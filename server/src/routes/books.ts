import { Router } from 'express';
import type { Filter, Sort } from 'mongodb';
import { getDb } from '../db/mongo.js';
import type { SeedBook } from '../db/seed.js';
import { optionalJwtAuth, requireJwtAuth } from '../middleware/jwtAuth.js';
import {
  createBookSchema,
  escapeRegex,
  parseObjectId,
  updateBookSchema,
} from '../middleware/validate.js';

export const booksRouter = Router();

interface BookDoc extends SeedBook {
  _id?: import('mongodb').ObjectId;
}

booksRouter.get('/', async (req, res, next) => {
  try {
    const db = getDb();
    const booksCol = db.collection<BookDoc>('books');

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const genre = typeof req.query.genre === 'string' ? req.query.genre.trim() : '';
    const availability =
      typeof req.query.availability === 'string' ? req.query.availability.trim() : '';
    const featured = req.query.featured === 'true';
    const sortParam = typeof req.query.sort === 'string' ? req.query.sort.trim() : 'newest';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

    const filter: Filter<BookDoc> = {};

    if (search) {
      const safePattern = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { title: safePattern },
        { author: safePattern },
        { isbn: safePattern },
        { genre: safePattern },
      ];
    }

    if (genre && genre.toLowerCase() !== 'all') {
      filter.genre = genre;
    }

    if (availability === 'available') {
      filter.availableCopies = { $gt: 0 };
    } else if (availability === 'checked-out') {
      filter.availableCopies = 0;
    }

    if (featured) {
      filter.featured = true;
    }

    let sortQuery: Sort = { createdAt: -1 };
    if (sortParam === 'title') {
      sortQuery = { title: 1 };
    } else if (sortParam === 'year-desc') {
      sortQuery = { publishedYear: -1, title: 1 };
    } else if (sortParam === 'available') {
      sortQuery = { availableCopies: -1, title: 1 };
    }

    const skip = (page - 1) * limit;

    const [items, total, genres, totalAvailableAgg] = await Promise.all([
      booksCol.find(filter).sort(sortQuery).skip(skip).limit(limit).toArray(),
      booksCol.countDocuments(filter),
      booksCol.distinct('genre'),
      booksCol
        .aggregate<{ totalAvailable: number; totalCopies: number }>([
          {
            $group: {
              _id: null,
              totalAvailable: { $sum: '$availableCopies' },
              totalCopies: { $sum: '$totalCopies' },
            },
          },
        ])
        .toArray(),
    ]);

    const statsRow = totalAvailableAgg[0] || { totalAvailable: 0, totalCopies: 0 };

    res.json({
      books: items.map((book) => ({
        ...book,
        _id: book._id?.toString(),
      })),
      genres: genres.sort((a, b) => a.localeCompare(b)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      stats: {
        totalTitles: await booksCol.countDocuments(),
        totalAvailableCopies: statsRow.totalAvailable,
        totalCollectionCopies: statsRow.totalCopies,
      },
    });
  } catch (err) {
    next(err);
  }
});

booksRouter.get('/:id', optionalJwtAuth, async (req, res, next) => {
  try {
    const objectId = parseObjectId(String(req.params.id));
    if (!objectId) {
      res.status(400).json({ error: 'Invalid book identifier.' });
      return;
    }

    const db = getDb();
    const book = await db.collection<BookDoc>('books').findOne({ _id: objectId });
    if (!book) {
      res.status(404).json({ error: 'Book not found in catalog.' });
      return;
    }

    let isWishlisted = false;
    let activeBorrowId: string | null = null;
    let activeBorrowDueDate: Date | null = null;

    if (req.user) {
      const [wishlistDoc, borrowDoc] = await Promise.all([
        db.collection('wishlists').findOne({
          userId: req.user.id,
          bookId: objectId,
        }),
        db.collection('borrows').findOne({
          userId: req.user.id,
          bookId: objectId,
          status: 'active',
        }),
      ]);

      isWishlisted = Boolean(wishlistDoc);
      if (borrowDoc) {
        activeBorrowId = borrowDoc._id.toString();
        activeBorrowDueDate = borrowDoc.dueDate as Date;
      }
    }

    res.json({
      book: {
        ...book,
        _id: book._id?.toString(),
      },
      userStatus: {
        isWishlisted,
        activeBorrowId,
        activeBorrowDueDate,
      },
    });
  } catch (err) {
    next(err);
  }
});

booksRouter.post('/', requireJwtAuth, async (req, res, next) => {
  try {
    const parsed = createBookSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid book details provided.',
      });
      return;
    }

    const db = getDb();
    const booksCol = db.collection<BookDoc>('books');

    const existingIsbn = await booksCol.findOne({ isbn: parsed.data.isbn });
    if (existingIsbn) {
      res.status(409).json({
        error: 'A volume with this ISBN already exists in BookNook.',
      });
      return;
    }

    const now = new Date();
    const newDoc: BookDoc = {
      ...parsed.data,
      addedBy: req.user!.id,
      createdAt: now,
      updatedAt: now,
    };

    const result = await booksCol.insertOne(newDoc);

    res.status(201).json({
      message: 'Volume added to BookNook catalog.',
      book: {
        ...newDoc,
        _id: result.insertedId.toString(),
      },
    });
  } catch (err) {
    next(err);
  }
});

booksRouter.patch('/:id', requireJwtAuth, async (req, res, next) => {
  try {
    const objectId = parseObjectId(String(req.params.id));
    if (!objectId) {
      res.status(400).json({ error: 'Invalid book identifier.' });
      return;
    }

    const parsed = updateBookSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid update payload.',
      });
      return;
    }

    const db = getDb();
    const booksCol = db.collection<BookDoc>('books');
    const existing = await booksCol.findOne({ _id: objectId });

    if (!existing) {
      res.status(404).json({ error: 'Book not found.' });
      return;
    }

    const isOwnerOrCurator =
      existing.addedBy === req.user!.id ||
      existing.addedBy === 'system' ||
      req.user!.role === 'librarian';

    if (!isOwnerOrCurator) {
      res.status(403).json({
        error: 'You can only edit volumes you contributed unless you are a librarian.',
      });
      return;
    }

    const nextTotal = parsed.data.totalCopies ?? existing.totalCopies;
    const nextAvailable = parsed.data.availableCopies ?? existing.availableCopies;
    if (nextAvailable > nextTotal) {
      res.status(400).json({
        error: 'Available copies cannot exceed total copies.',
      });
      return;
    }

    if (parsed.data.isbn && parsed.data.isbn !== existing.isbn) {
      const duplicate = await booksCol.findOne({
        isbn: parsed.data.isbn,
        _id: { $ne: objectId },
      });
      if (duplicate) {
        res.status(409).json({
          error: 'Another volume already uses this ISBN.',
        });
        return;
      }
    }

    const updateFields = {
      ...parsed.data,
      updatedAt: new Date(),
    };

    await booksCol.updateOne({ _id: objectId }, { $set: updateFields });
    const updated = await booksCol.findOne({ _id: objectId });

    res.json({
      message: 'Volume updated successfully.',
      book: updated ? { ...updated, _id: updated._id?.toString() } : null,
    });
  } catch (err) {
    next(err);
  }
});

booksRouter.delete('/:id', requireJwtAuth, async (req, res, next) => {
  try {
    const objectId = parseObjectId(String(req.params.id));
    if (!objectId) {
      res.status(400).json({ error: 'Invalid book identifier.' });
      return;
    }

    const db = getDb();
    const booksCol = db.collection<BookDoc>('books');
    const existing = await booksCol.findOne({ _id: objectId });

    if (!existing) {
      res.status(404).json({ error: 'Book not found.' });
      return;
    }

    const isOwnerOrCurator =
      existing.addedBy === req.user!.id ||
      existing.addedBy === 'system' ||
      req.user!.role === 'librarian';

    if (!isOwnerOrCurator) {
      res.status(403).json({
        error: 'You can only remove volumes you contributed unless you are a librarian.',
      });
      return;
    }

    const activeBorrows = await db.collection('borrows').countDocuments({
      bookId: objectId,
      status: 'active',
    });

    if (activeBorrows > 0) {
      res.status(409).json({
        error: 'Cannot remove this volume while copies are currently checked out.',
      });
      return;
    }

    await Promise.all([
      booksCol.deleteOne({ _id: objectId }),
      db.collection('wishlists').deleteMany({ bookId: objectId }),
    ]);

    res.json({ message: 'Volume removed from BookNook catalog.' });
  } catch (err) {
    next(err);
  }
});
