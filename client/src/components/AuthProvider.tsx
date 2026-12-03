'use client';

import React, { createContext, useCallback, useContext, useMemo } from 'react';
import toast from 'react-hot-toast';
import { authClient, clearCachedJwt } from '@/lib/auth-client';
import type { UserProfile } from '@/lib/types';

interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, refetch } = authClient.useSession();

  const refreshSession = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
      clearCachedJwt();
      await refetch();
      toast.success('Signed out of BookNook.');
    } catch {
      toast.error('Could not complete sign out. Please try again.');
    }
  }, [refetch]);

  const user = useMemo<UserProfile | null>(() => {
    if (!session?.user) return null;
    const u = session.user as {
      id: string;
      email: string;
      name: string;
      image?: string | null;
      role?: string;
    };
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      image: u.image ?? null,
      role: u.role || 'member',
    };
  }, [session]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading: isPending,
      refreshSession,
      signOut,
    }),
    [user, isPending, refreshSession, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
