import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { toNodeHandler } from 'better-auth/node';
import { initBetterAuth } from './auth/betterAuth.js';
import { env, isGoogleOAuthConfigured, isImgbbConfigured } from './config/env.js';
import { closeDb, ensureDbReady, isUsingMemoryDb } from './db/mongo.js';
import { booksRouter } from './routes/books.js';
import { shelfRouter } from './routes/shelf.js';
import { uploadRouter } from './routes/upload.js';

const app = express();

app.set('trust proxy', 1);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      if (
        origin === env.APP_URL ||
        origin.endsWith('.run.app') ||
        origin.includes('localhost') ||
        origin.includes('127.0.0.1')
      ) {
        callback(null, true);
        return;
      }
      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

let authHandler: ReturnType<typeof toNodeHandler> | null = null;

async function ensureInitialized() {
  const db = await ensureDbReady();
  if (!authHandler) {
    const auth = initBetterAuth(db);
    authHandler = toNodeHandler(auth);
  }
}

// Public auth capability status (never exposes secrets)
app.get('/api/auth/providers', (_req, res) => {
  res.json({
    emailAndPassword: true,
    googleOAuth: isGoogleOAuthConfigured,
    imgbbConfigured: isImgbbConfigured,
  });
});

// Mount Better Auth handler BEFORE express.json() so it can parse auth payloads cleanly
app.all('/api/auth/*', async (req, res, next) => {
  try {
    await ensureInitialized();
    return authHandler!(req, res);
  } catch (err) {
    next(err);
  }
});

app.use(express.json({ limit: '2mb' }));

// Ensure database is ready before API routes execute
app.use('/api', async (_req, _res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (err) {
    next(err);
  }
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    databaseMode: isUsingMemoryDb() ? 'mongodb-memory-fallback' : 'mongodb-uri',
    googleOAuthEnabled: isGoogleOAuthConfigured,
    imgbbEnabled: isImgbbConfigured,
  });
});

app.use('/api/books', booksRouter);
app.use('/api', shelfRouter);
app.use('/api/upload', uploadRouter);

// Centralized Express error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const message =
    err instanceof Error ? err.message : 'An unexpected server error occurred.';
  const status = message.includes('Only JPEG, PNG, WebP') || message.includes('File too large')
    ? 400
    : 500;
  console.error('[BookNook Server Error]', err);
  res.status(status).json({ error: message });
});

async function bootstrap() {
  await ensureInitialized();
  const server = app.listen(env.SERVER_PORT, '127.0.0.1', () => {
    console.log(`[BookNook Server] Express API listening on http://127.0.0.1:${env.SERVER_PORT}`);
  });

  const shutdown = async () => {
    server.close();
    await closeDb();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[BookNook Server] Failed to start:', err);
  process.exit(1);
});
