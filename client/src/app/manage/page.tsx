'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Edit3, Eye, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { CoverArt } from '@/components/CoverArt';
import { DeleteConfirmModal } from '@/components/DeleteConfirmModal';
import { deleteBook, fetchBooks } from '@/lib/api-client';
import type { Book } from '@/lib/types';

function ManageLibraryContent() {
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchBooks({ search: search.trim(), limit: 50, sort: 'newest' });
      setBooks(res.books);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load catalog.');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadBooks, 200);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await deleteBook(deleteTarget._id);
      toast.success(res.message);
      setDeleteTarget(null);
      await loadBooks();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove volume.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-base-300 pb-6">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-accent">
            Library Stewardship
          </p>
          <h1 className="mt-1.5 font-serif text-4xl font-semibold text-base-content">
            Manage Library Catalog
          </h1>
        </div>
        <Link href="/manage/new" className="btn btn-primary gap-2">
          <Plus className="h-4 w-4" />
          Add New Volume
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-base-content/50"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter managed volumes..."
            aria-label="Filter managed volumes"
            className="input input-bordered input-sm w-full bg-base-100 pl-9"
          />
        </div>
        <p className="text-sm text-base-content/70 tabular-nums">
          {loading ? 'Loading...' : `${books.length} cataloged volumes`}
        </p>
      </div>

      <div className="mt-6">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-20 animate-pulse rounded-lg border border-base-300 bg-base-200/70"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-lg border border-base-300 bg-base-200/40 p-8 text-center">
            <p className="font-serif text-xl font-semibold">{error}</p>
            <button type="button" onClick={loadBooks} className="btn btn-primary btn-sm mt-4 gap-2">
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-lg border border-base-300 bg-base-200/40 p-10 text-center">
            <p className="font-serif text-2xl font-semibold text-base-content">
              No Matching Volumes
            </p>
            <p className="mt-2 text-sm text-base-content/75">
              Add a new book or adjust your filter query.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-base-300 bg-base-100">
            <table className="table">
              <thead>
                <tr className="border-b border-base-300 text-xs tracking-wider uppercase text-base-content/65">
                  <th>Volume</th>
                  <th className="hidden md:table-cell">Collection</th>
                  <th className="hidden sm:table-cell">ISBN</th>
                  <th>Stock</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book._id} className="border-b border-base-300/60 hover:bg-base-200/35">
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-10 shrink-0 overflow-hidden rounded border border-base-300 bg-base-200">
                          <CoverArt
                            src={book.coverUrl}
                            title={book.title}
                            author={book.author}
                            genre={book.genre}
                            className="h-full w-full"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-serif text-base font-semibold text-base-content truncate max-w-[220px] sm:max-w-[280px]">
                            {book.title}
                          </p>
                          <p className="text-xs text-base-content/70 truncate">
                            {book.author} · <span className="tabular-nums">{book.publishedYear}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden md:table-cell text-sm text-base-content/80">
                      {book.genre}
                    </td>
                    <td className="hidden sm:table-cell text-xs text-base-content/70 tabular-nums">
                      {book.isbn}
                    </td>
                    <td>
                      <span
                        className={`text-xs font-medium tabular-nums ${
                          book.availableCopies > 0 ? 'text-success' : 'text-warning'
                        }`}
                      >
                        {book.availableCopies}/{book.totalCopies}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/books/${book._id}`}
                          aria-label={`Inspect ${book.title}`}
                          className="btn btn-ghost btn-xs"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          href={`/manage/edit/${book._id}`}
                          aria-label={`Edit ${book.title}`}
                          className="btn btn-ghost btn-xs text-primary"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(book)}
                          aria-label={`Delete ${book.title}`}
                          className="btn btn-ghost btn-xs text-error"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget?.title || ''}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}

export default function ManageLibraryPage() {
  return (
    <AuthGuard>
      <ManageLibraryContent />
    </AuthGuard>
  );
}
