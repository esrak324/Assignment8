import { betterAuth } from 'better-auth';
import { createAuthMiddleware, APIError } from 'better-auth/api';
import { mongodbAdapter } from '@better-auth/mongo-adapter';
import { jwt } from 'better-auth/plugins';
import type { Db } from 'mongodb';
import { env, isGoogleOAuthConfigured } from '../config/env.js';

let authInstance: ReturnType<typeof createAuthInstance> | null = null;

function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must include at least one number.';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must include at least one special character.';
  }
  return null;
}

function createAuthInstance(db: Db) {
  const isHttps = env.APP_URL.startsWith('https://') || env.NODE_ENV === 'production';

  return betterAuth({
    database: mongodbAdapter(db),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.APP_URL,
    basePath: '/api/auth',
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path === '/sign-up/email') {
          const password = typeof ctx.body?.password === 'string' ? ctx.body.password : '';
          const errorMsg = validatePasswordStrength(password);
          if (errorMsg) {
            throw new APIError('BAD_REQUEST', { message: errorMsg });
          }
        }
      }),
    },
    trustedOrigins: (request) => {
      const origins = new Set<string>([
        env.APP_URL,
        'http://localhost:3000',
        'http://127.0.0.1:3000',
      ]);
      const reqOrigin = request?.headers?.get('origin');
      if (reqOrigin && (reqOrigin.endsWith('.run.app') || reqOrigin.includes('localhost'))) {
        origins.add(reqOrigin);
      }
      return Array.from(origins);
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      autoSignIn: true,
    },
    ...(isGoogleOAuthConfigured
      ? {
          socialProviders: {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'member',
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    advanced: {
      useSecureCookies: isHttps,
      defaultCookieAttributes: {
        sameSite: isHttps ? 'none' : 'lax',
        secure: isHttps,
        httpOnly: true,
        ...(isHttps ? { partitioned: true } : {}),
      },
    },
    plugins: [
      jwt({
        jwt: {
          expirationSeconds: 60 * 30,
          definePayload: ({ user }) => ({
            sub: user.id,
            email: user.email,
            name: user.name,
            role: (user as { role?: string }).role || 'member',
          }),
        },
      }),
    ],
  });
}

export function initBetterAuth(db: Db) {
  if (!authInstance) {
    authInstance = createAuthInstance(db);
  }
  return authInstance;
}

export function getBetterAuth() {
  if (!authInstance) {
    throw new Error('Better Auth has not been initialized yet.');
  }
  return authInstance;
}
