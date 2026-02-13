export interface BlogPost {
  userId: number;
  id: number;
  title: string;
  body: string;
  created_at: string;
  // Optional computed properties
  excerpt?: string;
  author?: string;
  publishedDate?: Date;
  tags?: string[];
  readTime?: number;
  imageUrl?: string;
  isBookmarked?: boolean;
}

export interface BlogPostSummary {
  id: number;
  title: string;
  dateCreated: string;
  excerpt?: string;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export type SortField = 'title' | 'created_at' | 'id';
export type SortDirection = 'asc' | 'desc';

export interface SortOptions {
  field: SortField;
  direction: SortDirection;
}

export interface FilterOptions {
  searchTerm: string;
  sortOptions: SortOptions;
}

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}