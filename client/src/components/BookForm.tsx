'use client';

import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus, Loader2, Upload, X } from 'lucide-react';
import { CoverArt } from './CoverArt';
import { uploadBookCover } from '@/lib/api-client';
import type { BookFormValues } from '@/lib/types';

const GENRE_OPTIONS = [
  'Literary Fiction',
  'Botany & Nature',
  'Astronomy & Essays',
  'Essays & Memoir',
  'Architecture & Design',
  'History & Craft',
  'Philosophy',
  'Typography & Print',
  'Science & Mathematics',
  'Poetry',
];

interface BookFormProps {
  initialValues?: BookFormValues;
  submitLabel: string;
  onSubmit: (values: BookFormValues) => Promise<void>;
  onCancel: () => void;
}

const DEFAULT_VALUES: BookFormValues = {
  title: '',
  author: '',
  isbn: '',
  genre: 'Literary Fiction',
  publishedYear: new Date().getFullYear(),
  pageCount: 240,
  language: 'English',
  description: '',
  coverUrl: '',
  totalCopies: 3,
  availableCopies: 3,
  featured: false,
};

export function BookForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: BookFormProps) {
  const [values, setValues] = useState<BookFormValues>(initialValues || DEFAULT_VALUES);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMeta, setUploadMeta] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFieldChange = <K extends keyof BookFormValues>(
    field: K,
    val: BookFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    setFormError(null);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid JPEG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Cover image must be 5 MB or smaller.');
      return;
    }

    setIsUploading(true);
    try {
      const result = await uploadBookCover(file);
      handleFieldChange('coverUrl', result.url);
      setUploadMeta(
        result.provider === 'imgbb'
          ? 'Hosted via ImgBB'
          : 'Uploaded to library preview storage'
      );
      toast.success('Book cover uploaded successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Cover upload failed.';
      toast.error(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (values.title.trim().length < 2) {
      setFormError('Title must be at least 2 characters.');
      return;
    }
    if (values.author.trim().length < 2) {
      setFormError('Author name must be at least 2 characters.');
      return;
    }
    if (values.isbn.trim().length < 10) {
      setFormError('Please provide a valid ISBN (minimum 10 characters).');
      return;
    }
    if (values.description.trim().length < 15) {
      setFormError('Description must be at least 15 characters.');
      return;
    }
    if (values.availableCopies > values.totalCopies) {
      setFormError('Available copies cannot exceed total copies.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...values,
        title: values.title.trim(),
        author: values.author.trim(),
        isbn: values.isbn.trim(),
        genre: values.genre.trim(),
        language: values.language.trim() || 'English',
        description: values.description.trim(),
        coverUrl: values.coverUrl.trim(),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to save volume.';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left column: Cover Preview & ImgBB Upload */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-lg border border-base-300 bg-base-200/50 p-4">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-base-content/65 mb-3">
            Cover Preview
          </p>
          <div className="mx-auto aspect-[3/4] max-w-[240px] overflow-hidden rounded-md border border-base-300 shadow-sm">
            <CoverArt
              src={values.coverUrl}
              title={values.title || 'Untitled Volume'}
              author={values.author || 'Author Name'}
              genre={values.genre}
              className="h-full w-full"
            />
          </div>

          <div className="mt-4 space-y-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileUpload}
              className="hidden"
              id="cover-upload-input"
            />
            <label
              htmlFor="cover-upload-input"
              className={`btn btn-outline btn-sm w-full border-primary/40 text-primary hover:bg-primary hover:text-primary-content ${
                isUploading ? 'btn-disabled' : ''
              }`}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading Cover...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  Upload Cover Image
                </>
              )}
            </label>

            {uploadMeta && (
              <p className="text-center text-xs text-success font-medium">{uploadMeta}</p>
            )}

            <div>
              <label
                htmlFor="coverUrl"
                className="block text-xs font-medium text-base-content/75 mb-1"
              >
                Or paste external cover URL
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="coverUrl"
                  type="text"
                  value={values.coverUrl}
                  onChange={(e) => handleFieldChange('coverUrl', e.target.value)}
                  placeholder="https://i.ibb.co/..."
                  className="input input-bordered input-sm w-full bg-base-100 text-xs"
                />
                {values.coverUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      handleFieldChange('coverUrl', '');
                      setUploadMeta('');
                    }}
                    aria-label="Clear cover URL"
                    className="btn btn-ghost btn-sm px-2"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-[11px] text-base-content/60">
                Uses ImgBB API when configured; falls back to an editorial linen cover if left
                blank.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right column: Bibliographic Fields */}
      <div className="lg:col-span-8 space-y-5 rounded-lg border border-base-300 bg-base-100 p-6">
        {formError && (
          <div
            role="alert"
            className="rounded-md border border-error/30 bg-error/10 px-4 py-3 text-sm text-error"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="block text-sm font-medium text-base-content mb-1.5">
              Book Title
            </label>
            <input
              id="title"
              type="text"
              required
              value={values.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              placeholder="e.g., The Botanist's Herbarium"
              className="input input-bordered w-full bg-base-100"
            />
          </div>

          <div>
            <label htmlFor="author" className="block text-sm font-medium text-base-content mb-1.5">
              Author
            </label>
            <input
              id="author"
              type="text"
              required
              value={values.author}
              onChange={(e) => handleFieldChange('author', e.target.value)}
              placeholder="e.g., Margaret Hale"
              className="input input-bordered w-full bg-base-100"
            />
          </div>

          <div>
            <label htmlFor="isbn" className="block text-sm font-medium text-base-content mb-1.5">
              ISBN
            </label>
            <input
              id="isbn"
              type="text"
              required
              value={values.isbn}
              onChange={(e) => handleFieldChange('isbn', e.target.value)}
              placeholder="978-0-94821-190-4"
              className="input input-bordered w-full bg-base-100 tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="genre" className="block text-sm font-medium text-base-content mb-1.5">
              Genre / Collection
            </label>
            <select
              id="genre"
              value={GENRE_OPTIONS.includes(values.genre) ? values.genre : 'Literary Fiction'}
              onChange={(e) => handleFieldChange('genre', e.target.value)}
              className="select select-bordered w-full bg-base-100"
            >
              {GENRE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="language"
              className="block text-sm font-medium text-base-content mb-1.5"
            >
              Language
            </label>
            <input
              id="language"
              type="text"
              required
              value={values.language}
              onChange={(e) => handleFieldChange('language', e.target.value)}
              placeholder="English"
              className="input input-bordered w-full bg-base-100"
            />
          </div>

          <div>
            <label
              htmlFor="publishedYear"
              className="block text-sm font-medium text-base-content mb-1.5"
            >
              Published Year
            </label>
            <input
              id="publishedYear"
              type="number"
              required
              min={1450}
              max={new Date().getFullYear() + 1}
              value={values.publishedYear}
              onChange={(e) => handleFieldChange('publishedYear', Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="pageCount"
              className="block text-sm font-medium text-base-content mb-1.5"
            >
              Page Count
            </label>
            <input
              id="pageCount"
              type="number"
              required
              min={1}
              max={10000}
              value={values.pageCount}
              onChange={(e) => handleFieldChange('pageCount', Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="totalCopies"
              className="block text-sm font-medium text-base-content mb-1.5"
            >
              Total Copies
            </label>
            <input
              id="totalCopies"
              type="number"
              required
              min={1}
              max={500}
              value={values.totalCopies}
              onChange={(e) => handleFieldChange('totalCopies', Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="availableCopies"
              className="block text-sm font-medium text-base-content mb-1.5"
            >
              Available Copies
            </label>
            <input
              id="availableCopies"
              type="number"
              required
              min={0}
              max={values.totalCopies}
              value={values.availableCopies}
              onChange={(e) => handleFieldChange('availableCopies', Number(e.target.value))}
              className="input input-bordered w-full bg-base-100 tabular-nums"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="description"
              className="block text-sm font-medium text-base-content mb-1.5"
            >
              Editorial Synopsis
            </label>
            <textarea
              id="description"
              rows={4}
              required
              value={values.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              placeholder="Write a concise summary of the volume, its themes, and historical or literary context..."
              className="textarea textarea-bordered w-full bg-base-100 leading-relaxed"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between rounded-md border border-base-300 bg-base-200/40 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-base-content">Feature in Homepage Carousel</p>
              <p className="text-xs text-base-content/65">
                Include this volume in the curated Swiper showcase on the landing page.
              </p>
            </div>
            <input
              type="checkbox"
              checked={values.featured}
              onChange={(e) => handleFieldChange('featured', e.target.checked)}
              className="toggle toggle-primary"
              aria-label="Feature in homepage carousel"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-base-300 pt-5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="btn btn-ghost"
          >
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting || isUploading} className="btn btn-primary px-6">
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" />
                {submitLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
