'use client';

import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';

export const authClient = createAuthClient({
  baseURL: typeof window !== 'undefined' ? window.location.origin : '',
  basePath: '/api/auth',
  plugins: [jwtClient()],
});

let cachedJwt: { token: string; expiresAt: number } | null = null;

export function clearCachedJwt() {
  cachedJwt = null;
}

export async function getAuthJwt(): Promise<string | null> {
  const now = Date.now();
  if (cachedJwt && cachedJwt.expiresAt > now + 30_000) {
    return cachedJwt.token;
  }

  try {
    const { data, error } = await authClient.token();
    if (error || !data?.token) {
      cachedJwt = null;
      return null;
    }

    // Cache JWT strictly in JS memory for 10 minutes
    cachedJwt = {
      token: data.token,
      expiresAt: now + 10 * 60 * 1000,
    };
    return data.token;
  } catch {
    cachedJwt = null;
    return null;
  }
}
