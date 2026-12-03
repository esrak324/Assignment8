'use client';

import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface CoverArtProps {
  src?: string;
  title: string;
  author: string;
  genre?: string;
  className?: string;
}

export function CoverArt({ src, title, author, genre, className = '' }: CoverArtProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src && !failed);

  if (showImage) {
    return (
      <div className={`relative overflow-hidden bg-base-200 ${className}`}>
        <img
          src={src}
          alt={`Cover of ${title} by ${author}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
        />
      </div>
    );
  }

  // Bespoke archival linen hardcover fallback (never shows broken frame)
  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-primary p-5 text-primary-content ${className}`}
    >
      <div className="pointer-events-none absolute inset-3 border border-accent/45" />
      <div className="relative z-10 flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-primary-content/75">
        <span className="truncate max-w-[80%]">{genre || 'Archive Edition'}</span>
        <BookOpen className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
      </div>

      <div className="relative z-10 my-auto py-4">
        <div className="mb-3 h-px w-8 bg-accent/70" />
        <p className="font-serif text-lg leading-snug font-semibold text-primary-content line-clamp-3">
          {title}
        </p>
      </div>

      <div className="relative z-10 border-t border-primary-content/15 pt-2.5">
        <p className="text-xs tracking-wide text-primary-content/85 truncate">{author}</p>
      </div>
    </div>
  );
}
