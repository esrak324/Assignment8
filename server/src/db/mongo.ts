import { Db, MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from '../config/env.js';
import { seedInitialBooks } from './seed.js';

let client: MongoClient | null = null;
let db: Db | null = null;
let memoryServer: MongoMemoryServer | null = null;
let usingMemoryDb = false;
let initPromise: Promise<Db> | null = null;

async function createIndexes(database: Db): Promise<void> {
  const books = database.collection('books');
  await books.createIndex({ isbn: 1 }, { unique: true });
  await books.createIndex({ genre: 1 });
  await books.createIndex({ createdAt: -1 });
  await books.createIndex(
    { title: 'text', author: 'text', genre: 'text', description: 'text' },
    { name: 'books_search_text' }
  );

  const borrows = database.collection('borrows');
  await borrows.createIndex({ userId: 1, status: 1 });
  await borrows.createIndex({ bookId: 1, status: 1 });

  const wishlists = database.collection('wishlists');
  await wishlists.createIndex({ userId: 1, bookId: 1 }, { unique: true });
}

async function connectInternal(): Promise<Db> {
  let uri = env.MONGODB_URI;

  if (!uri) {
    console.log('[BookNook DB] MONGODB_URI not set. Starting embedded MongoDB server for preview...');
    memoryServer = await MongoMemoryServer.create({
      instance: {
        dbName: 'booknook',
      },
    });
    uri = memoryServer.getUri('booknook');
    usingMemoryDb = true;
  }

  client = new MongoClient(uri);
  await client.connect();
  db = client.db('booknook');

  await createIndexes(db);
  await seedInitialBooks(db);

  console.log(
    usingMemoryDb
      ? '[BookNook DB] Connected to embedded MongoDB (booknook).'
      : '[BookNook DB] Connected to external MongoDB cluster.'
  );

  return db;
}

export async function ensureDbReady(): Promise<Db> {
  if (db) return db;
  if (!initPromise) {
    initPromise = connectInternal().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export function getDb(): Db {
  if (!db) {
    throw new Error('Database has not been initialized yet.');
  }
  return db;
}

export function getMongoClient(): MongoClient {
  if (!client) {
    throw new Error('MongoClient has not been initialized yet.');
  }
  return client;
}

export function isUsingMemoryDb(): boolean {
  return usingMemoryDb;
}

export async function closeDb(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
