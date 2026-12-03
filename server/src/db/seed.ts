import type { Db } from 'mongodb';

export interface SeedBook {
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: number;
  pageCount: number;
  language: string;
  description: string;
  coverUrl: string;
  totalCopies: number;
  availableCopies: number;
  featured: boolean;
  addedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const INITIAL_CATALOG: Omit<SeedBook, 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Field Notes of the Silent Botanist',
    author: 'Margaret Hale',
    isbn: '978-0-94821-104-1',
    genre: 'Botany & Nature',
    publishedYear: 2021,
    pageCount: 312,
    language: 'English',
    description:
      'An intimate natural history following forty seasons of woodland specimen drawing, alpine herbarium pressing, and quiet observation across northern temperate forests.',
    coverUrl: '/images/cover-botanist.jpg',
    totalCopies: 4,
    availableCopies: 3,
    featured: true,
    addedBy: 'system',
  },
  {
    title: 'The Crossing',
    author: 'Clara Vance',
    isbn: '978-0-94821-118-8',
    genre: 'Literary Fiction',
    publishedYear: 2023,
    pageCount: 288,
    language: 'English',
    description:
      'Spanning three autumn decades between an island lighthouse and a mainland archive, The Crossing traces two estranged siblings piecing together a vanished cartographer’s notebooks.',
    coverUrl: '/images/cover-crossing.jpg',
    totalCopies: 5,
    availableCopies: 4,
    featured: true,
    addedBy: 'system',
  },
  {
    title: 'The Cosmos Within',
    author: 'Eleanor Vance',
    isbn: '978-0-94821-127-0',
    genre: 'Astronomy & Essays',
    publishedYear: 2022,
    pageCount: 344,
    language: 'English',
    description:
      'A luminous meditation on brass astrolabes, medieval star catalogues, and how early skywatchers measured silence, distance, and wonder long before radio telescopes.',
    coverUrl: '/images/cover-cosmos.jpg',
    totalCopies: 3,
    availableCopies: 2,
    featured: true,
    addedBy: 'system',
  },
  {
    title: 'The Whispering Woods',
    author: 'Elizabeth Reed',
    isbn: '978-0-94821-139-3',
    genre: 'Essays & Memoir',
    publishedYear: 2020,
    pageCount: 224,
    language: 'English',
    description:
      'Twelve linked essays written in a cedar cabin at the edge of an old-growth pine reserve, reflecting on solitude, winter light, and the slow grammar of the seasons.',
    coverUrl: '/images/cover-woods.jpg',
    totalCopies: 4,
    availableCopies: 4,
    featured: true,
    addedBy: 'system',
  },
  {
    title: 'Harmony in Stone & Green',
    author: 'Elara Vance',
    isbn: '978-0-94821-145-4',
    genre: 'Architecture & Design',
    publishedYear: 2024,
    pageCount: 276,
    language: 'English',
    description:
      'An architectural monograph examining timber, raw limestone, and daylight courtyards across twenty contemporary retreats designed to sit lightly inside living landscapes.',
    coverUrl: '/images/cover-harmony.jpg',
    totalCopies: 3,
    availableCopies: 1,
    featured: true,
    addedBy: 'system',
  },
  {
    title: "The Cartographer's Almanac",
    author: 'Julian Mercer',
    isbn: '978-0-94821-152-2',
    genre: 'History & Craft',
    publishedYear: 2019,
    pageCount: 410,
    language: 'English',
    description:
      'A richly researched chronicle of copperplate mapmakers, coastal soundings, and hand-tinted vellum atlases from sixteenth-century Amsterdam to modern topographic surveys.',
    coverUrl: '',
    totalCopies: 2,
    availableCopies: 2,
    featured: false,
    addedBy: 'system',
  },
  {
    title: 'On Quiet Rooms',
    author: 'Soren Lindqvist',
    isbn: '978-0-94821-168-3',
    genre: 'Philosophy',
    publishedYear: 2021,
    pageCount: 196,
    language: 'English',
    description:
      'Brief philosophical investigations into reading rooms, monastic libraries, acoustic stillness, and why physical spaces shape the depth of human attention.',
    coverUrl: '',
    totalCopies: 3,
    availableCopies: 0,
    featured: false,
    addedBy: 'system',
  },
  {
    title: 'Paper, Ink & Margin',
    author: 'Beatrice Thorne',
    isbn: '978-0-94821-174-4',
    genre: 'Typography & Print',
    publishedYear: 2023,
    pageCount: 256,
    language: 'English',
    description:
      'From rag cotton paper mills to classical Venetian proportions, this handbook celebrates the tactile craft of bookmaking, marginalia, and enduring serif letterforms.',
    coverUrl: '',
    totalCopies: 4,
    availableCopies: 3,
    featured: false,
    addedBy: 'system',
  },
];

export async function seedInitialBooks(db: Db): Promise<void> {
  const booksCol = db.collection<SeedBook>('books');
  const existingCount = await booksCol.countDocuments();
  if (existingCount > 0) {
    return;
  }

  const now = new Date();
  const docs: SeedBook[] = INITIAL_CATALOG.map((book, idx) => ({
    ...book,
    createdAt: new Date(now.getTime() - (INITIAL_CATALOG.length - idx) * 86400000),
    updatedAt: now,
  }));

  await booksCol.insertMany(docs);
  console.log(`[BookNook DB] Seeded ${docs.length} initial library volumes into MongoDB.`);
}
