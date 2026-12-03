'use client';

import Link from 'next/link';
import React from 'react';
import { RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="text-xs font-medium tracking-[0.2em] uppercase text-error">
        Reading Room Interruption
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-base-content headline-balance">
        Something Went Unexpectedly Wrong
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-base-content/75">
        {error?.message || 'An unexpected error interrupted this page.'}
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary gap-2 px-6">
          <RotateCcw className="h-4 w-4" />
          Try Again
        </button>
        <Link href="/" className="btn btn-outline border-base-300 text-base-content">
          Return Home
        </Link>
      </div>
    </section>
  );
}
