import { Injectable, signal, computed, effect } from '@angular/core';

@Injectable()
export class BookmarkService {
  private readonly STORAGE_KEY = 'blog-bookmarks';

  // Private signal for bookmarked post IDs
  private readonly _bookmarkedIds = signal<Set<number>>(new Set());

  // Public readonly signals
  readonly bookmarkedIds = computed(() => Array.from(this._bookmarkedIds()));
  readonly bookmarkedCount = computed(() => this._bookmarkedIds().size);

  constructor() {
    // Load bookmarks from localStorage on initialization
    this.loadBookmarksFromStorage();

    // Auto-save bookmarks when they change
    effect(() => {
      this.saveBookmarksToStorage();
    });
  }

  /**
   * Add a post to bookmarks
   */
  addBookmark(postId: number): void {
    const currentBookmarks = this._bookmarkedIds();
    if (!currentBookmarks.has(postId)) {
      const updatedBookmarks = new Set(currentBookmarks);
      updatedBookmarks.add(postId);
      this._bookmarkedIds.set(updatedBookmarks);
      console.log(`Added bookmark for post ${postId}`);
    }
  }

  /**
   * Remove a post from bookmarks
   */
  removeBookmark(postId: number): void {
    const currentBookmarks = this._bookmarkedIds();
    if (currentBookmarks.has(postId)) {
      const updatedBookmarks = new Set(currentBookmarks);
      updatedBookmarks.delete(postId);
      this._bookmarkedIds.set(updatedBookmarks);
      console.log(`Removed bookmark for post ${postId}`);
    }
  }

  /**
   * Check if a post is bookmarked
   */
  isBookmarked(postId: number): boolean {
    return this._bookmarkedIds().has(postId);
  }

  /**
   * Get all bookmarked post IDs
   */
  listBookmarks(): number[] {
    return this.bookmarkedIds();
  }

  /**
   * Toggle bookmark status for a post
   */
  toggleBookmark(postId: number): void {
    if (this.isBookmarked(postId)) {
      this.removeBookmark(postId);
    } else {
      this.addBookmark(postId);
    }
  }

  /**
   * Clear all bookmarks
   */
  clearAllBookmarks(): void {
    this._bookmarkedIds.set(new Set());
    console.log('Cleared all bookmarks');
  }

  /**
   * Get bookmarks as a computed signal for reactive UI updates
   */
  getBookmarksSignal() {
    return this.bookmarkedIds;
  }

  /**
   * Check if a specific post ID is bookmarked (reactive)
   */
  isBookmarkedSignal(postId: number) {
    return computed(() => this._bookmarkedIds().has(postId));
  }

  /**
   * Load bookmarks from localStorage
   */
  private loadBookmarksFromStorage(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const bookmarkArray: number[] = JSON.parse(stored);
        this._bookmarkedIds.set(new Set(bookmarkArray));
        console.log(`Loaded ${bookmarkArray.length} bookmarks from localStorage`);
      }
    } catch (error) {
      console.error('Failed to load bookmarks from localStorage:', error);
      this._bookmarkedIds.set(new Set());
    }
  }

  /**
   * Save bookmarks to localStorage
   */
  private saveBookmarksToStorage(): void {
    try {
      const bookmarkArray = Array.from(this._bookmarkedIds());
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(bookmarkArray));
    } catch (error) {
      console.error('Failed to save bookmarks to localStorage:', error);
    }
  }

  /**
   * Get storage statistics
   */
  getStorageStats() {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return {
      itemCount: this.bookmarkedCount(),
      storageSize: stored ? new Blob([stored]).size : 0,
      lastModified: stored ? new Date().toISOString() : null
    };
  }

  /**
   * Export bookmarks as JSON string
   */
  exportBookmarks(): string {
    return JSON.stringify({
      bookmarks: this.bookmarkedIds(),
      exportedAt: new Date().toISOString(),
      version: '1.0'
    }, null, 2);
  }

  /**
   * Import bookmarks from JSON string
   */
  importBookmarks(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.bookmarks && Array.isArray(data.bookmarks)) {
        this._bookmarkedIds.set(new Set(data.bookmarks));
        console.log(`Imported ${data.bookmarks.length} bookmarks`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to import bookmarks:', error);
      return false;
    }
  }
}