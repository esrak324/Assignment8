'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, RefreshCw, Search, X } from 'lucide-react';
import { BookCard } from '@/components/BookCard';
import { fetchBooks } from '@/lib/api-client';
import type { Book } from '@/lib/types';

export default function CatalogPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchBooks({
        search: debouncedSearch,
        genre: selectedGenre,
        availability,
        sort,
        page,
        limit: 9,
      });
      setBooks(res.books);
      setGenres(res.genres);
      setTotalPages(res.pagination.totalPages);
      setTotalCount(res.pagination.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load catalog.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedGenre, availability, sort, page]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const resetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedGenre('All');
    setAvailability('all');
    setSort('newest');
    setPage(1);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="border-b border-base-300 pb-8">
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-accent">
          Library Archive
        </p>
        <div className="mt-1.5 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-serif text-4xl font-semibold text-base-content headline-balance">
            BookNook Catalog
          </h1>
          <p className="text-sm text-base-content/70 tabular-nums">
            {loading ? 'Searching archive...' : `${totalCount} volumes matched`}
          </p>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-base-content/50"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by title, author, ISBN, or subject..."
              aria-label="Search books"
              className="input input-bordered w-full bg-base-100 pl-10 pr-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-base-content/50 hover:text-primary"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by availability"
              className="select select-bordered w-full bg-base-100"
            >
              <option value="all">All Availability</option>
              <option value="available">Available Now</option>
              <option value="checked-out">Checked Out</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort catalog"
              className="select select-bordered w-full bg-base-100"
            >
              <option value="newest">Recently Added</option>
              <option value="title">Title (A–Z)</option>
              <option value="year-desc">Publication Year</option>
              <option value="available">Most Available</option>
            </select>
          </div>
        </div>

        {/* Interactive Genre Segmented Filter Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          {['All', ...genres].map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => {
                  setSelectedGenre(genre);
                  setPage(1);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-primary text-primary-content'
                    : 'bg-base-200 text-base-content/75 hover:bg-base-300 hover:text-base-content'
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Area */}
      <div className="mt-10">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-lg border border-base-300 bg-base-200/70"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-lg border border-base-300 bg-base-200/40 p-10 text-center">
            <p className="font-serif text-2xl font-semibold text-base-content">
              Unable to Load Catalog
            </p>
            <p className="mt-2 text-sm text-base-content/75">{error}</p>
            <button
              type="button"
              onClick={loadCatalog}
              className="btn btn-primary btn-sm mt-5 gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-lg border border-base-300 bg-base-200/40 p-12 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-primary/70" aria-hidden="true" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-base-content">
              No Volumes Match Your Query
            </h2>
            <p className="mt-2 text-sm text-base-content/75">
              Try clearing your search keywords or switching to all collections.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn btn-primary btn-sm mt-5"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="btn btn-sm btn-outline border-base-300"
                >
                  Previous
                </button>
                <span className="text-sm text-base-content/75 tabular-nums">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="btn btn-sm btn-outline border-base-300"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
