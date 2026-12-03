import { ObjectId } from 'mongodb';
import { z } from 'zod';

export function isValidCoverUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith('/images/') || value.startsWith('/uploads/')) {
    return !value.includes('..');
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const createBookSchema = z
  .object({
    title: z.string().trim().min(2, 'Title must be at least 2 characters').max(180),
    author: z.string().trim().min(2, 'Author must be at least 2 characters').max(120),
    isbn: z
      .string()
      .trim()
      .min(10, 'ISBN must be at least 10 characters')
      .max(24, 'ISBN cannot exceed 24 characters'),
    genre: z.string().trim().min(2, 'Genre is required').max(60),
    publishedYear: z.coerce
      .number()
      .int()
      .min(1450, 'Published year must be 1450 or later')
      .max(new Date().getFullYear() + 1, 'Published year cannot be in the distant future'),
    pageCount: z.coerce.number().int().min(1, 'Page count must be at least 1').max(10000),
    language: z.string().trim().min(2).max(40).default('English'),
    description: z
      .string()
      .trim()
      .min(15, 'Description must be at least 15 characters')
      .max(2000),
    coverUrl: z
      .string()
      .trim()
      .max(500)
      .default('')
      .refine(isValidCoverUrl, 'Cover URL must be a valid HTTP/HTTPS URL or library asset path'),
    totalCopies: z.coerce.number().int().min(1, 'Total copies must be at least 1').max(500),
    availableCopies: z.coerce.number().int().min(0, 'Available copies cannot be negative').max(500),
    featured: z.boolean().optional().default(false),
  })
  .refine((data) => data.availableCopies <= data.totalCopies, {
    message: 'Available copies cannot exceed total copies',
    path: ['availableCopies'],
  });

export const updateBookSchema = z
  .object({
    title: z.string().trim().min(2).max(180).optional(),
    author: z.string().trim().min(2).max(120).optional(),
    isbn: z.string().trim().min(10).max(24).optional(),
    genre: z.string().trim().min(2).max(60).optional(),
    publishedYear: z.coerce.number().int().min(1450).max(new Date().getFullYear() + 1).optional(),
    pageCount: z.coerce.number().int().min(1).max(10000).optional(),
    language: z.string().trim().min(2).max(40).optional(),
    description: z.string().trim().min(15).max(2000).optional(),
    coverUrl: z
      .string()
      .trim()
      .max(500)
      .refine(isValidCoverUrl, 'Cover URL must be a valid HTTP/HTTPS URL or library asset path')
      .optional(),
    totalCopies: z.coerce.number().int().min(1).max(500).optional(),
    availableCopies: z.coerce.number().int().min(0).max(500).optional(),
    featured: z.boolean().optional(),
  })
  .refine(
    (data) =>
      data.totalCopies === undefined ||
      data.availableCopies === undefined ||
      data.availableCopies <= data.totalCopies,
    {
      message: 'Available copies cannot exceed total copies',
      path: ['availableCopies'],
    }
  );

export function parseObjectId(id: string): ObjectId | null {
  if (!id || typeof id !== 'string' || !ObjectId.isValid(id)) {
    return null;
  }
  return new ObjectId(id);
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
