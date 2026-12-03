'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BookOpen, RefreshCw } from 'lucide-react';
import { BookCard } from '@/components/BookCard';
import { FeaturedSwiper } from '@/components/FeaturedSwiper';
import { fetchBooks } from '@/lib/api-client';
import type { Book } from '@/lib/types';

export default function HomePage() {
  const [featuredBooks, setFeaturedBooks] = useState<Book[]>([]);
  const [recentBooks, setRecentBooks] = useState<Book[]>([]);
  const [stats, setStats] = useState({
    totalTitles: 0,
    totalAvailableCopies: 0,
    totalCollectionCopies: 0,
    genreCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadLibrary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [featuredRes, catalogRes] = await Promise.all([
        fetchBooks({ featured: true, limit: 10 }),
        fetchBooks({ sort: 'newest', limit: 6 }),
      ]);

      setFeaturedBooks(
        featuredRes.books.length > 0 ? featuredRes.books : catalogRes.books.slice(0, 5)
      );
      setRecentBooks(catalogRes.books.slice(0, 3));
      setStats({
        totalTitles: catalogRes.stats.totalTitles,
        totalAvailableCopies: catalogRes.stats.totalAvailableCopies,
        totalCollectionCopies: catalogRes.stats.totalCollectionCopies,
        genreCount: catalogRes.genres.length,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach library catalog.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  return (
    <div>
      {/* 1. Split Editorial Hero */}
      <section className="border-b border-base-300 bg-base-100">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-accent">
                Curated Reading Room
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-[1.12] font-semibold text-base-content headline-balance sm:text-5xl">
                Quiet Spaces for Enduring Literature
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-base-content/80">
                Browse thoughtfully chosen volumes across fiction, botany, architecture, and
                essays. Borrow copies for fourteen days, keep a personal shelf, and steward our
                shared collection.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/catalog" className="btn btn-primary gap-2 px-6">
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/my-shelf"
                  className="text-sm font-medium text-primary underline decoration-accent/70 underline-offset-4 transition-colors hover:text-secondary"
                >
                  Open My Shelf
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] overflow-hidden rounded-lg border border-base-300 bg-base-200 shadow-sm sm:min-h-[360px]">
                <img
                  src="/images/hero-library.jpg"
                  alt="Sunlit BookNook reading room with deep forest green shelves and linen books"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column Library Operational Strip below the split */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-base-300 pt-8 md:grid-cols-4">
            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-base-content/60">
                Cataloged Titles
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-primary tabular-nums">
                {loading ? '—' : stats.totalTitles}
              </p>
            </div>
            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-base-content/60">
                Copies Available
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-primary tabular-nums">
                {loading ? '—' : stats.totalAvailableCopies}
              </p>
            </div>
            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-base-content/60">
                Subject Collections
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-primary tabular-nums">
                {loading ? '—' : stats.genreCount}
              </p>
            </div>
            <div>
              <p className="text-xs tracking-[0.14em] uppercase text-base-content/60">
                Lending Window
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-primary tabular-nums">
                14 Days
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Volumes Carousel (Swiper.js) */}
      <section id="featured" className="border-b border-base-300 bg-base-200/45 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {loading ? (
            <div>
              <div className="mb-6 h-10 w-64 animate-pulse rounded bg-base-200" />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-96 animate-pulse rounded-lg border border-base-300 bg-base-100"
                  />
                ))}
              </div>
            </div>
          ) : error ? (
            <div className="rounded-lg border border-base-300 bg-base-100 p-8 text-center">
              <p className="font-serif text-xl font-semibold text-base-content">
                Could Not Load Featured Volumes
              </p>
              <p className="mt-2 text-sm text-base-content/70">{error}</p>
              <button
                type="button"
                onClick={loadLibrary}
                className="btn btn-primary btn-sm mt-5 gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Retry Connection
              </button>
            </div>
          ) : (
            <FeaturedSwiper books={featuredBooks} />
          )}
        </div>
      </section>

      {/* 3. Recent Additions + Curatorial Note */}
      <section className="py-16 bg-base-100">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-accent">
                New Arrivals
              </p>
              <h2 className="mt-1 font-serif text-3xl font-semibold text-base-content headline-balance">
                Recently Shelved
              </h2>
            </div>
            <Link
              href="/catalog"
              className="text-sm font-medium text-primary hover:text-secondary transition-colors"
            >
              View full catalog &rarr;
            </Link>
          </div>

          {!loading && !error && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentBooks.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          )}

          {/* Editorial Mission / Call to Steward */}
          <div className="mt-16 grid grid-cols-1 gap-8 rounded-lg border border-base-300 bg-base-200/55 p-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-accent">
                Library Stewardship
              </p>
              <blockquote className="mt-2 font-serif text-2xl leading-snug text-base-content italic headline-balance">
                &ldquo;A thoughtful small library gives every volume room to breathe, and every
                reader a quiet desk to return to.&rdquo;
              </blockquote>
              <div className="mt-6 grid grid-cols-1 gap-4 text-sm text-base-content/80 sm:grid-cols-3">
                <div>
                  <p className="font-semibold text-primary">01. Borrow &amp; Return</p>
                  <p className="mt-1">Check out available editions with live copy tracking.</p>
                </div>
                <div>
                  <p className="font-semibold text-primary">02. Reading Wishlist</p>
                  <p className="mt-1">Bookmark forthcoming titles to your personal shelf.</p>
                </div>
                <div>
                  <p className="font-semibold text-primary">03. Contribute Volumes</p>
                  <p className="mt-1">Upload book covers and catalog new editions anytime.</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 border-t border-base-300 pt-6 lg:col-span-4 lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
              <BookOpen className="h-6 w-6 text-primary" aria-hidden="true" />
              <p className="text-sm text-base-content/75 lg:text-right">
                Have a book to add to our shared archive?
              </p>
              <Link href="/manage/new" className="btn btn-primary btn-sm px-5">
                Catalog a Volume
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
