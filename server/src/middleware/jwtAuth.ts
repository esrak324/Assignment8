import { fromNodeHeaders } from 'better-auth/node';
import type { NextFunction, Request, Response } from 'express';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { getBetterAuth } from '../auth/betterAuth.js';
import { env } from '../config/env.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: string;
  image?: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getLocalJwks() {
  if (!cachedJwks) {
    cachedJwks = createRemoteJWKSet(
      new URL(`http://127.0.0.1:${env.SERVER_PORT}/api/auth/jwks`)
    );
  }
  return cachedJwks;
}

async function resolveUserFromRequest(req: Request): Promise<AuthenticatedUser | null> {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) {
      try {
        const { payload } = await jwtVerify(token, getLocalJwks(), {
          issuer: env.APP_URL,
          audience: env.APP_URL,
        });
        if (payload.sub) {
          return {
            id: String(payload.sub),
            email: String(payload.email || ''),
            name: String(payload.name || 'Reader'),
            role: String(payload.role || 'member'),
          };
        }
      } catch {
        // Invalid or expired Bearer token; fall through to check if session fallback applies only when no explicit bad token was forged.
        return null;
      }
    }
  }

  // Fallback to Better Auth session cookie for direct SSR/same-origin requests
  try {
    const auth = getBetterAuth();
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });
    if (session?.user) {
      const u = session.user as {
        id: string;
        email: string;
        name: string;
        role?: string;
        image?: string | null;
      };
      return {
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role || 'member',
        image: u.image ?? null,
      };
    }
  } catch {
    return null;
  }

  return null;
}

export async function requireJwtAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const user = await resolveUserFromRequest(req);
  if (!user) {
    res.status(401).json({
      error: 'Authentication required. Please sign in to continue.',
    });
    return;
  }
  req.user = user;
  next();
}

export async function optionalJwtAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const user = await resolveUserFromRequest(req);
  if (user) {
    req.user = user;
  }
  next();
}
