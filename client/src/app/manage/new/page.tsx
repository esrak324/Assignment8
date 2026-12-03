'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React from 'react';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { AuthGuard } from '@/components/AuthGuard';
import { BookForm } from '@/components/BookForm';
import { createBook } from '@/lib/api-client';
import type { BookFormValues } from '@/lib/types';

function NewBookContent() {
  const router = useRouter();

  const handleCreate = async (values: BookFormValues) => {
    const res = await createBook(values);
    toast.success(res.message);
    router.push(`/books/${res.book._id}`);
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
          Catalog Contribution
        </p>
        <h1 className="mt-1 font-serif text-4xl font-semibold text-base-content">
          Add a New Volume
        </h1>
      </div>

      <BookForm
        submitLabel="Add Volume to Library"
        onSubmit={handleCreate}
        onCancel={() => router.push('/manage')}
      />
    </section>
  );
}

export default function NewBookPage() {
  return (
    <AuthGuard>
      <NewBookContent />
    </AuthGuard>
  );
}
