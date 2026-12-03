import { getAuthJwt } from './auth-client';
import type {
  Book,
  BookDetailResponse,
  BookFormValues,
  BooksResponse,
  ShelfResponse,
} from './types';

async function apiRequest<T>(
  path: string,
  options: RequestInit & { requireJwt?: boolean } = {}
): Promise<T> {
  const { requireJwt = false, headers: customHeaders, ...rest } = options;
  const headers = new Headers(customHeaders);

  if (requireJwt) {
    const token = await getAuthJwt();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  if (rest.body && !(rest.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...rest,
    headers,
    credentials: 'include',
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }

  return data;
}

export async function fetchBooks(params?: {
  search?: string;
  genre?: string;
  availability?: string;
  featured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<BooksResponse> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.genre && params.genre !== 'All') qs.set('genre', params.genre);
  if (params?.availability && params.availability !== 'all') {
    qs.set('availability', params.availability);
  }
  if (params?.featured) qs.set('featured', 'true');
  if (params?.sort) qs.set('sort', params.sort);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));

  const query = qs.toString();
  return apiRequest<BooksResponse>(`/api/books${query ? `?${query}` : ''}`);
}

export async function fetchBookById(id: string): Promise<BookDetailResponse> {
  return apiRequest<BookDetailResponse>(`/api/books/${encodeURIComponent(id)}`, {
    requireJwt: true,
  });
}

export async function createBook(payload: BookFormValues): Promise<{ message: string; book: Book }> {
  return apiRequest<{ message: string; book: Book }>('/api/books', {
    method: 'POST',
    body: JSON.stringify(payload),
    requireJwt: true,
  });
}

export async function updateBook(
  id: string,
  payload: Partial<BookFormValues>
): Promise<{ message: string; book: Book }> {
  return apiRequest<{ message: string; book: Book }>(`/api/books/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
    requireJwt: true,
  });
}

export async function deleteBook(id: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/books/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    requireJwt: true,
  });
}

export async function fetchShelf(): Promise<ShelfResponse> {
  return apiRequest<ShelfResponse>('/api/shelf', { requireJwt: true });
}

export async function borrowBook(bookId: string): Promise<{ message: string; availableCopies: number }> {
  return apiRequest<{ message: string; availableCopies: number }>('/api/borrows', {
    method: 'POST',
    body: JSON.stringify({ bookId }),
    requireJwt: true,
  });
}

export async function returnBook(borrowId: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/borrows/${encodeURIComponent(borrowId)}/return`, {
    method: 'PATCH',
    requireJwt: true,
  });
}

export async function addToWishlist(bookId: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/wishlist/${encodeURIComponent(bookId)}`, {
    method: 'POST',
    requireJwt: true,
  });
}

export async function removeFromWishlist(bookId: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/wishlist/${encodeURIComponent(bookId)}`, {
    method: 'DELETE',
    requireJwt: true,
  });
}

export async function uploadBookCover(
  file: File
): Promise<{ url: string; provider: string; notice?: string }> {
  const formData = new FormData();
  formData.append('image', file);
  return apiRequest<{ url: string; provider: string; notice?: string }>('/api/upload/cover', {
    method: 'POST',
    body: formData,
    requireJwt: true,
  });
}

export async function fetchAuthProviders(): Promise<{
  emailAndPassword: boolean;
  googleOAuth: boolean;
  imgbbConfigured: boolean;
}> {
  return apiRequest('/api/auth/providers');
}
