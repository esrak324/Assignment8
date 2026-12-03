import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const runtimeAuthSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  SERVER_PORT: Number(process.env.SERVER_PORT || 5000),
  APP_URL: (process.env.APP_URL || process.env.BETTER_AUTH_URL || 'http://localhost:3000').replace(/\/$/, ''),
  MONGODB_URI: process.env.MONGODB_URI?.trim() || '',
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET?.trim() || runtimeAuthSecret,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID?.trim() || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET?.trim() || '',
  IMGBB_API_KEY: process.env.IMGBB_API_KEY?.trim() || '',
};

export const isGoogleOAuthConfigured = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
export const isImgbbConfigured = Boolean(env.IMGBB_API_KEY);
