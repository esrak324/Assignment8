'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Bookmark,
  BookOpenCheck,
  Edit3,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { CoverArt } from '@/components/CoverArt';
import {
  addToWishlist,
  borrowBook,
  fetchBookById,
  removeFromWishlist,
  returnBook,
} from '@/lib/api-client';
import type { Book } from '@/lib/types';

export default function BookDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();

  const bookId = params?.id || '';

  const [book, setBook] = useState<Book | null>(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [activeBorrowId, setActiveBorrowId] = useState<string | null>(null);
  const [activeBorrowDueDate, setActiveBorrowDueDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState<'borrow' | 'return' | 'wishlist' | null>(null);

  const loadBook = useCallback(async () => {
    if (!bookId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchBookById(bookId);
      setBook(res.book);
      setIsWishlisted(res.userStatus.isWishlisted);
      setActiveBorrowId(res.userStatus.activeBorrowId);
      setActiveBorrowDueDate(res.userStatus.activeBorrowDueDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load volume details.');
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  useEffect(() => {
    loadBook();
  }, [loadBook]);

  const requireSignedIn = () => {
    if (!user) {
      toast('Please sign in to borrow or save books.');
      router.push(`/login?redirect=${encodeURIComponent(`/books/${bookId}`)}`);
      return false;
    }
    return true;
  };

  const handleBorrow = async () => {
    if (!requireSignedIn() || !book) return;
    setActionBusy('borrow');
    try {
      const res = await borrowBook(book._id);
      toast.success(res.message);
      await loadBook();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not borrow volume.');
    } finally {
      setActionBusy(null);
    }
  };

  const handleReturn = async () => {
    if (!requireSignedIn() || !activeBorrowId) return;
    setActionBusy('return');
    try {
      const res = await returnBook(activeBorrowId);
      toast.success(res.message);
      await loadBook();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not return volume.');
    } finally {
      setActionBusy(null);
    }
  };

  const handleWishlistToggle = async () => {
    if (!requireSignedIn() || !book) return;
    setActionBusy('wishlist');
    try {
      if (isWishlisted) {
        const res = await removeFromWishlist(book._id);
        setIsWishlisted(false);
        toast.success(res.message);
      } else {
        const res = await addToWishlist(book._id);
        setIsWishlisted(true);
        toast.success(res.message);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update wishlist.');
    } finally {
      setActionBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="h-6 w-36 animate-pulse rounded bg-base-200" />
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-[3/4] animate-pulse rounded-lg bg-base-200 lg:col-span-5" />
          <div className="space-y-4 lg:col-span-7">
            <div className="h-10 w-3/4 animate-pulse rounded bg-base-200" />
            <div className="h-5 w-48 animate-pulse rounded bg-base-200" />
            <div className="h-32 w-full animate-pulse rounded bg-base-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-serif text-3xl font-semibold text-base-content">
          Volume Unavailable
        </h1>
        <p className="mt-3 text-sm text-base-content/75">
          {error || 'This book could not be found in the BookNook catalog.'}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/catalog" className="btn btn-primary btn-sm">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const isAvailable = book.availableCopies > 0;
  const canEdit =
    Boolean(user) &&
    (book.addedBy === user?.id || book.addedBy === 'system' || user?.role === 'librarian');

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link
        href="/catalog"
        className="inline-flex items-center gap-2 text-sm font-medium text-base-content/75 transition-colors hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Catalog
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left: Cover Presentation */}
        <div className="lg:col-span-5">
          <div className="mx-auto max-w-sm overflow-hidden rounded-lg border border-base-300 bg-base-200/70 p-4 shadow-sm lg:max-w-none">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-md">
              <CoverArt
                src={book.coverUrl}
                title={book.title}
                author={book.author}
                genre={book.genre}
                className="h-full w-full"
              />
            </div>
          </div>
        </div>

        {/* Right: Bibliographic Module */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase text-accent">
            <span>{book.genre}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{book.publishedYear}</span>
            {book.featured && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-primary">Featured Volume</span>
              </>
            )}
          </div>

          <h1 className="mt-2 font-serif text-4xl leading-tight font-semibold text-base-content headline-balance">
            {book.title}
          </h1>
          <p className="mt-2 text-lg text-base-content/80">by {book.author}</p>

          {/* Primary Circulation Actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3 border-y border-base-300 py-5">
            {activeBorrowId ? (
              <button
                type="button"
                onClick={handleReturn}
                disabled={actionBusy !== null}
                className="btn btn-primary gap-2 px-6"
              >
                {actionBusy === 'return' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RotateCcw className="h-4 w-4" />
                )}
                Return Volume
              </button>
            ) : (
              <button
                type="button"
                onClick={handleBorrow}
                disabled={!isAvailable || actionBusy !== null}
                className="btn btn-primary gap-2 px-6"
              >
                {actionBusy === 'borrow' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BookOpenCheck className="h-4 w-4" />
                )}
                {isAvailable ? 'Borrow Volume (14 Days)' : 'Currently Checked Out'}
              </button>
            )}

            <button
              type="button"
              onClick={handleWishlistToggle}
              disabled={actionBusy !== null}
              className={`btn gap-2 ${
                isWishlisted
                  ? 'btn-secondary'
                  : 'btn-outline border-base-300 text-base-content hover:border-primary'
              }`}
            >
              {actionBusy === 'wishlist' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Bookmark className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
              )}
              {isWishlisted ? 'Saved on Wishlist' : 'Save to Wishlist'}
            </button>

            {canEdit && (
              <Link
                href={`/manage/edit/${book._id}`}
                className="btn btn-ghost gap-2 text-primary"
              >
                <Edit3 className="h-4 w-4" />
                Edit Details
              </Link>
            )}
          </div>

          {activeBorrowId && activeBorrowDueDate && (
            <div className="mt-4 rounded-md border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-primary">
              You currently hold a copy of this edition. Due back by{' '}
              <strong className="tabular-nums">
                {new Date(activeBorrowDueDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </strong>
              .
            </div>
          )}

          {/* Editorial Synopsis */}
          <div className="mt-7">
            <h2 className="font-serif text-xl font-semibold text-base-content">Synopsis</h2>
            <p className="mt-3 max-w-prose text-base leading-relaxed text-base-content/85">
              {book.description}
            </p>
          </div>

          {/* Bibliographic Definition List */}
          <div className="mt-8 rounded-lg border border-base-300 bg-base-200/45 p-5">
            <h2 className="text-xs font-medium tracking-[0.16em] uppercase text-base-content/65">
              Bibliographic Record
            </h2>
            <dl className="mt-4 divide-y divide-base-300/80 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-base-content/70">ISBN</dt>
                <dd className="font-medium text-base-content tabular-nums">{book.isbn}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-base-content/70">Publication Year</dt>
                <dd className="font-medium text-base-content tabular-nums">
                  {book.publishedYear}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-base-content/70">Length</dt>
                <dd className="font-medium text-base-content tabular-nums">
                  {book.pageCount} pages
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-base-content/70">Language</dt>
                <dd className="font-medium text-base-content">{book.language}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-base-content/70">Shelf Availability</dt>
                <dd
                  className={`font-medium tabular-nums ${
                    isAvailable ? 'text-success' : 'text-warning'
                  }`}
                >
                  {book.availableCopies} of {book.totalCopies} copies available
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
