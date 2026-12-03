'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { BookOpen, Bookmark, Loader2, RefreshCw, RotateCcw, Trash2 } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { useAuth } from '@/components/AuthProvider';
import { CoverArt } from '@/components/CoverArt';
import { fetchShelf, removeFromWishlist, returnBook } from '@/lib/api-client';
import type { ShelfResponse } from '@/lib/types';

function ShelfContent() {
  const { user } = useAuth();
  const [shelf, setShelf] = useState<ShelfResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadShelf = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchShelf();
      setShelf(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load your reading shelf.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShelf();
  }, [loadShelf]);

  const handleReturn = async (borrowId: string) => {
    setBusyId(borrowId);
    try {
      const res = await returnBook(borrowId);
      toast.success(res.message);
      await loadShelf();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to return volume.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveWishlist = async (bookId: string) => {
    setBusyId(bookId);
    try {
      const res = await removeFromWishlist(bookId);
      toast.success(res.message);
      await loadShelf();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update wishlist.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-base-300 pb-6">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-accent">
            Personal Reading Room
          </p>
          <h1 className="mt-1.5 font-serif text-4xl font-semibold text-base-content">
            {user?.name}&rsquo;s Shelf
          </h1>
        </div>
        <Link href="/catalog" className="btn btn-outline btn-sm border-base-300">
          Browse Catalog
        </Link>
      </div>

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-lg border border-base-300 bg-base-200/70"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-10 rounded-lg border border-base-300 bg-base-200/40 p-8 text-center">
          <p className="font-serif text-xl font-semibold">{error}</p>
          <button type="button" onClick={loadShelf} className="btn btn-primary btn-sm mt-4 gap-2">
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {/* Currently Borrowed */}
          <div>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-base-content">
                Active Loans ({shelf?.activeBorrows.length || 0})
              </h2>
            </div>

            {!shelf?.activeBorrows.length ? (
              <div className="rounded-lg border border-base-300 bg-base-200/40 p-8 text-center">
                <BookOpen className="mx-auto h-7 w-7 text-primary/70" aria-hidden="true" />
                <p className="mt-3 font-serif text-xl font-semibold text-base-content">
                  No Active Borrowed Volumes
                </p>
                <p className="mt-1 text-sm text-base-content/70">
                  Explore the catalog to borrow an available edition for fourteen days.
                </p>
                <Link href="/catalog" className="btn btn-primary btn-sm mt-4">
                  Explore Catalog
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {shelf.activeBorrows.map((record) => (
                  <div
                    key={record._id}
                    className="flex gap-4 rounded-lg border border-base-300 bg-base-100 p-4"
                  >
                    <Link
                      href={`/books/${record.book._id}`}
                      className="h-32 w-24 shrink-0 overflow-hidden rounded-md bg-base-200"
                    >
                      <CoverArt
                        src={record.book.coverUrl}
                        title={record.book.title}
                        author={record.book.author}
                        genre={record.book.genre}
                        className="h-full w-full"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <p className="text-xs text-base-content/60">{record.book.genre}</p>
                        <Link
                          href={`/books/${record.book._id}`}
                          className="mt-0.5 block font-serif text-lg font-semibold text-base-content hover:text-primary truncate"
                        >
                          {record.book.title}
                        </Link>
                        <p className="text-sm text-base-content/75 truncate">
                          {record.book.author}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-base-300/70 pt-3">
                        <span className="text-xs text-base-content/70 tabular-nums">
                          Due{' '}
                          {new Date(record.dueDate).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleReturn(record._id)}
                          disabled={busyId === record._id}
                          className="btn btn-primary btn-xs gap-1.5"
                        >
                          {busyId === record._id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <RotateCcw className="h-3 w-3" />
                          )}
                          Return
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Wishlist */}
          <div>
            <h2 className="mb-5 font-serif text-2xl font-semibold text-base-content">
              Saved Wishlist ({shelf?.wishlist.length || 0})
            </h2>

            {!shelf?.wishlist.length ? (
              <div className="rounded-lg border border-base-300 bg-base-200/40 p-8 text-center">
                <Bookmark className="mx-auto h-7 w-7 text-accent" aria-hidden="true" />
                <p className="mt-3 font-serif text-xl font-semibold text-base-content">
                  Your Wishlist Is Empty
                </p>
                <p className="mt-1 text-sm text-base-content/70">
                  Save titles from any book detail page to keep a reading list for later.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {shelf.wishlist.map((entry) => (
                  <div
                    key={entry._id}
                    className="flex flex-col justify-between rounded-lg border border-base-300 bg-base-100 p-4"
                  >
                    <div className="flex gap-4">
                      <Link
                        href={`/books/${entry.book._id}`}
                        className="h-28 w-20 shrink-0 overflow-hidden rounded-md bg-base-200"
                      >
                        <CoverArt
                          src={entry.book.coverUrl}
                          title={entry.book.title}
                          author={entry.book.author}
                          genre={entry.book.genre}
                          className="h-full w-full"
                        />
                      </Link>
                      <div className="min-w-0">
                        <p className="text-xs text-base-content/60 truncate">
                          {entry.book.genre} · {entry.book.publishedYear}
                        </p>
                        <Link
                          href={`/books/${entry.book._id}`}
                          className="mt-1 block font-serif text-base font-semibold text-base-content hover:text-primary line-clamp-2"
                        >
                          {entry.book.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-base-content/75 truncate">
                          {entry.book.author}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-base-300/70 pt-3">
                      <Link
                        href={`/books/${entry.book._id}`}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        View Edition &rarr;
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleRemoveWishlist(entry.book._id)}
                        disabled={busyId === entry.book._id}
                        className="btn btn-ghost btn-xs text-error gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Borrow History */}
          {shelf && shelf.borrowHistory.length > 0 && (
            <div>
              <h2 className="mb-4 font-serif text-2xl font-semibold text-base-content">
                Returned History ({shelf.borrowHistory.length})
              </h2>
              <div className="overflow-x-auto rounded-lg border border-base-300 bg-base-100">
                <table className="table table-sm">
                  <thead>
                    <tr className="border-b border-base-300 text-xs uppercase text-base-content/65">
                      <th>Volume</th>
                      <th>Borrowed</th>
                      <th>Returned</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shelf.borrowHistory.map((item) => (
                      <tr key={item._id} className="border-b border-base-300/60">
                        <td>
                          <Link
                            href={`/books/${item.book._id}`}
                            className="font-medium text-base-content hover:text-primary"
                          >
                            {item.book.title}
                          </Link>
                          <p className="text-xs text-base-content/65">{item.book.author}</p>
                        </td>
                        <td className="tabular-nums text-xs">
                          {new Date(item.borrowedAt).toLocaleDateString()}
                        </td>
                        <td className="tabular-nums text-xs">
                          {item.returnedAt ? new Date(item.returnedAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default function MyShelfPage() {
  return (
    <AuthGuard>
      <ShelfContent />
    </AuthGuard>
  );
}
