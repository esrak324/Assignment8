'use client';

import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect } from 'react';
import { useAuth } from './AuthProvider';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !user) {
      const nextParam = encodeURIComponent(pathname || '/my-shelf');
      router.replace(`/login?redirect=${nextParam}`);
    }
  }, [isLoading, user, pathname, router]);

  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="space-y-4">
          <div className="h-8 w-56 animate-pulse rounded bg-base-200" />
          <div className="h-4 w-80 animate-pulse rounded bg-base-200" />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-64 animate-pulse rounded-lg border border-base-300 bg-base-200/70"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
