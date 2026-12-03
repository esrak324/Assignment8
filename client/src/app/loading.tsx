import React from 'react';

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="space-y-4">
        <div className="h-6 w-40 animate-pulse rounded bg-base-200" />
        <div className="h-12 w-3/4 max-w-lg animate-pulse rounded bg-base-200" />
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="h-80 animate-pulse rounded-lg border border-base-300 bg-base-200/60"
          />
        ))}
      </div>
    </div>
  );
}
