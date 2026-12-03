import Link from 'next/link';
import React from 'react';

export function Footer() {
  return (
    <footer className="border-t border-base-300 bg-primary text-primary-content">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link href="/" className="font-serif text-2xl font-semibold tracking-tight">
              BookNook
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-primary-content/80">
              A quiet, curated online reading room for discovering enduring literature,
              tracking personal loans, and stewarding shared community volumes.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent">
                Library
              </p>
              <ul className="mt-3 space-y-2 text-primary-content/85">
                <li>
                  <Link href="/catalog" className="hover:text-accent transition-colors">
                    Browse Catalog
                  </Link>
                </li>
                <li>
                  <Link href="/#featured" className="hover:text-accent transition-colors">
                    Featured Volumes
                  </Link>
                </li>
                <li>
                  <Link href="/my-shelf" className="hover:text-accent transition-colors">
                    My Shelf
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent">
                Curation
              </p>
              <ul className="mt-3 space-y-2 text-primary-content/85">
                <li>
                  <Link href="/manage" className="hover:text-accent transition-colors">
                    Manage Library
                  </Link>
                </li>
                <li>
                  <Link href="/manage/new" className="hover:text-accent transition-colors">
                    Add a Volume
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-accent transition-colors">
                    Member Sign In
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-sm md:text-right">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-accent">
              Borrowing Policy
            </p>
            <p className="mt-3 leading-relaxed text-primary-content/80">
              Standard 14-day lending window per volume. Returns update shelf availability
              in real time.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-primary-content/15 pt-6 text-xs text-primary-content/70 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} BookNook Online Library. All rights reserved.</p>
          <p>Curated in forest green, warm ivory, and antique gold.</p>
        </div>
      </div>
    </footer>
  );
}
