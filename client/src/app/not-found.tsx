import Link from 'next/link';
import React from 'react';
import { BookOpen } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-base-300 bg-base-200 text-primary">
        <BookOpen className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="mt-6 text-xs font-medium tracking-[0.2em] uppercase text-accent">
        404 · Page Not Found
      </p>
      <h1 className="mt-2 font-serif text-4xl font-semibold text-base-content headline-balance">
        This Shelf Appears Empty
      </h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-base-content/75">
        The volume or page you requested could not be located in the BookNook archive. It may
        have been moved or removed from circulation.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/catalog" className="btn btn-primary px-6">
          Browse Catalog
        </Link>
        <Link href="/" className="btn btn-outline border-base-300 text-base-content">
          Return Home
        </Link>
      </div>
    </section>
  );
}
