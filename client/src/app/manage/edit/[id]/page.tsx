'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { BookForm } from '@/components/BookForm';
import { fetchBookById, updateBook } from '@/lib/api-client';
import type { BookFormValues } from '@/lib/types';

function EditBookContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const bookId = params?.id || '';

  const [initialValues, setInitialValues] = useState<BookFormValues | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!bookId) return;
    fetchBookById(bookId)
      .then((res) => {
        const b = res.book;
        setInitialValues({
          title: b.title,
          author: b.author,
          isbn: b.isbn,
          genre: b.genre,
          publishedYear: b.publishedYear,
          pageCount: b.pageCount,
          language: b.language,
          description: b.description,
          coverUrl: b.coverUrl,
          totalCopies: b.totalCopies,
          availableCopies: b.availableCopies,
          featured: b.featured,
        });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load volume for editing.');
      })
      .finally(() => setLoading(false));
  }, [bookId]);

  const handleUpdate = async (values: BookFormValues) => {
    const res = await updateBook(bookId, values);
    toast.success(res.message);
    router.push(`/books/${bookId}`);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Link
        href="/manage"
        className="inline-flex items-center gap-2 text-sm font-medium text-base-content/75 hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Manage Library
      </Link>

      <div className="mt-6 mb-8 border-b border-base-300 pb-5">
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-accent">
          Catalog Curation
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-base-content">
          Edit Volume Record
        </h1>
      </div>

      {loading ? (
        <div className="h-96 animate-pulse rounded-lg border border-base-300 bg-base-200/70" />
      ) : error || !initialValues ? (
        <div className="rounded-lg border border-base-300 bg-base-200/40 p-8 text-center">
          <p className="font-serif text-xl font-semibold">{error || 'Volume not found.'}</p>
          <Link href="/manage" className="btn btn-primary btn-sm mt-4">
            Return to Manage Library
          </Link>
        </div>
      ) : (
        <BookForm
          initialValues={initialValues}
          submitLabel="Save Changes"
          onSubmit={handleUpdate}
          onCancel={() => router.push('/manage')}
        />
      )}
    </section>
  );
}

export default function EditBookPage() {
  return (
    <AuthGuard>
      <EditBookContent />
    </AuthGuard>
  );
}
