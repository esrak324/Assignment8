import Link from 'next/link';
import React from 'react';
import { CoverArt } from './CoverArt';
import type { Book } from '@/lib/types';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const isAvailable = book.availableCopies > 0;

  return (
    <Link
      href={`/books/${book._id}`}
      className="group flex h-full flex-col rounded-lg border border-base-300 bg-base-100 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <div className="p-3 pb-0">
        <div className="aspect-[3/4] w-full overflow-hidden rounded-md bg-base-200">
          <CoverArt
            src={book.coverUrl}
            title={book.title}
            author={book.author}
            genre={book.genre}
            className="h-full w-full"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 pt-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-base-content/65">
            <span className="truncate max-w-[140px]">{book.genre}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{book.publishedYear}</span>
          </div>

          <h3 className="mt-1.5 font-serif text-lg leading-snug font-semibold text-base-content transition-colors group-hover:text-primary line-clamp-2">
            {book.title}
          </h3>

          <p className="mt-1 text-sm text-base-content/75 truncate">{book.author}</p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-base-300/80 pt-3 text-xs">
          <span
            className={`font-medium tabular-nums ${
              isAvailable ? 'text-success' : 'text-warning'
            }`}
          >
            {isAvailable
              ? `${book.availableCopies} of ${book.totalCopies} available`
              : 'Checked out'}
          </span>
          <span className="font-medium text-primary transition-transform duration-200 group-hover:translate-x-0.5">
            Inspect &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
}
