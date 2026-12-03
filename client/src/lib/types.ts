export interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: number;
  pageCount: number;
  language: string;
  description: string;
  coverUrl: string;
  totalCopies: number;
  availableCopies: number;
  featured: boolean;
  addedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookFormValues {
  title: string;
  author: string;
  isbn: string;
  genre: string;
  publishedYear: number;
  pageCount: number;
  language: string;
  description: string;
  coverUrl: string;
  totalCopies: number;
  availableCopies: number;
  featured: boolean;
}

export interface BooksResponse {
  books: Book[];
  genres: string[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: {
    totalTitles: number;
    totalAvailableCopies: number;
    totalCollectionCopies: number;
  };
}

export interface BookDetailResponse {
  book: Book;
  userStatus: {
    isWishlisted: boolean;
    activeBorrowId: string | null;
    activeBorrowDueDate: string | null;
  };
}

export interface BorrowRecord {
  _id: string;
  borrowedAt: string;
  dueDate: string;
  returnedAt?: string | null;
  status: 'active' | 'returned';
  book: Book;
}

export interface WishlistRecord {
  _id: string;
  addedAt: string;
  book: Book;
}

export interface ShelfResponse {
  activeBorrows: BorrowRecord[];
  borrowHistory: BorrowRecord[];
  wishlist: WishlistRecord[];
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  role?: string;
}
