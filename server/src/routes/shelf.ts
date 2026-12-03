import { Router } from 'express';
import { getDb } from '../db/mongo.js';
import { requireJwtAuth } from '../middleware/jwtAuth.js';
import { parseObjectId } from '../middleware/validate.js';

export const shelfRouter = Router();

shelfRouter.use(requireJwtAuth);

shelfRouter.get('/shelf', async (req, res, next) => {
  try {
    const db = getDb();
    const userId = req.user!.id;

    const [borrows, wishlists] = await Promise.all([
      db
        .collection('borrows')
        .aggregate([
          { $match: { userId } },
          { $sort: { borrowedAt: -1 } },
          {
            $lookup: {
              from: 'books',
              localField: 'bookId',
              foreignField: '_id',
              as: 'book',
            },
          },
          { $unwind: { path: '$book', preserveNullAndEmptyArrays: true } },
        ])
        .toArray(),
      db
        .collection('wishlists')
        .aggregate([
          { $match: { userId } },
          { $sort: { createdAt: -1 } },
          {
            $lookup: {
              from: 'books',
              localField: 'bookId',
              foreignField: '_id',
              as: 'book',
            },
          },
          { $unwind: '$book' },
        ])
        .toArray(),
    ]);

    res.json({
      activeBorrows: borrows
        .filter((b) => b.status === 'active' && b.book)
        .map((b) => ({
          _id: b._id.toString(),
          borrowedAt: b.borrowedAt,
          dueDate: b.dueDate,
          status: b.status,
          book: { ...b.book, _id: b.book._id.toString() },
        })),
      borrowHistory: borrows
        .filter((b) => b.status === 'returned' && b.book)
        .map((b) => ({
          _id: b._id.toString(),
          borrowedAt: b.borrowedAt,
          dueDate: b.dueDate,
          returnedAt: b.returnedAt,
          status: b.status,
          book: { ...b.book, _id: b.book._id.toString() },
        })),
      wishlist: wishlists.map((w) => ({
        _id: w._id.toString(),
        addedAt: w.createdAt,
        book: { ...w.book, _id: w.book._id.toString() },
      })),
    });
  } catch (err) {
    next(err);
  }
});

shelfRouter.post('/borrows', async (req, res, next) => {
  try {
    const bookIdStr = typeof req.body?.bookId === 'string' ? req.body.bookId : '';
    const bookId = parseObjectId(bookIdStr);
    if (!bookId) {
      res.status(400).json({ error: 'Valid bookId is required.' });
      return;
    }

    const db = getDb();
    const userId = req.user!.id;

    const existingActive = await db.collection('borrows').findOne({
      userId,
      bookId,
      status: 'active',
    });

    if (existingActive) {
      res.status(409).json({
        error: 'You already have an active borrow for this volume.',
      });
      return;
    }

    const updatedBook = await db.collection('books').findOneAndUpdate(
      { _id: bookId, availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 }, $set: { updatedAt: new Date() } },
      { returnDocument: 'after' }
    );

    if (!updatedBook) {
      res.status(409).json({
        error: 'No copies are currently available for borrowing.',
      });
      return;
    }

    const now = new Date();
    const dueDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const borrowDoc = {
      bookId,
      userId,
      borrowedAt: now,
      dueDate,
      returnedAt: null,
      status: 'active' as const,
    };

    const result = await db.collection('borrows').insertOne(borrowDoc);

    res.status(201).json({
      message: 'Volume checked out for 14 days.',
      borrow: {
        ...borrowDoc,
        _id: result.insertedId.toString(),
        bookId: bookId.toString(),
      },
      availableCopies: updatedBook.availableCopies,
    });
  } catch (err) {
    next(err);
  }
});

shelfRouter.patch('/borrows/:id/return', async (req, res, next) => {
  try {
    const borrowId = parseObjectId(String(req.params.id));
    if (!borrowId) {
      res.status(400).json({ error: 'Invalid borrow identifier.' });
      return;
    }

    const db = getDb();
    const userId = req.user!.id;

    const borrow = await db.collection('borrows').findOne({ _id: borrowId });
    if (!borrow) {
      res.status(404).json({ error: 'Borrow record not found.' });
      return;
    }

    if (borrow.userId !== userId && req.user!.role !== 'librarian') {
      res.status(403).json({ error: 'You can only return your own borrowed volumes.' });
      return;
    }

    if (borrow.status === 'returned') {
      res.status(409).json({ error: 'This volume has already been returned.' });
      return;
    }

    const now = new Date();
    await db.collection('borrows').updateOne(
      { _id: borrowId },
      { $set: { status: 'returned', returnedAt: now } }
    );

    await db.collection('books').updateOne(
      { _id: borrow.bookId },
      { $inc: { availableCopies: 1 }, $set: { updatedAt: now } }
    );

    res.json({ message: 'Volume returned to library shelf.' });
  } catch (err) {
    next(err);
  }
});

shelfRouter.post('/wishlist/:bookId', async (req, res, next) => {
  try {
    const bookId = parseObjectId(String(req.params.bookId));
    if (!bookId) {
      res.status(400).json({ error: 'Invalid book identifier.' });
      return;
    }

    const db = getDb();
    const bookExists = await db.collection('books').findOne({ _id: bookId }, { projection: { _id: 1 } });
    if (!bookExists) {
      res.status(404).json({ error: 'Book not found.' });
      return;
    }

    await db.collection('wishlists').updateOne(
      { userId: req.user!.id, bookId },
      { $setOnInsert: { userId: req.user!.id, bookId, createdAt: new Date() } },
      { upsert: true }
    );

    res.status(201).json({ message: 'Saved to your reading wishlist.' });
  } catch (err) {
    next(err);
  }
});

shelfRouter.delete('/wishlist/:bookId', async (req, res, next) => {
  try {
    const bookId = parseObjectId(String(req.params.bookId));
    if (!bookId) {
      res.status(400).json({ error: 'Invalid book identifier.' });
      return;
    }

    const db = getDb();
    await db.collection('wishlists').deleteOne({
      userId: req.user!.id,
      bookId,
    });

    res.json({ message: 'Removed from your reading wishlist.' });
  } catch (err) {
    next(err);
  }
});
