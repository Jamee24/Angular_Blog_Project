import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map, tap, catchError } from 'rxjs';
import { BlogPost, CacheEntry } from '../interfaces/blog-post.interface';

@Injectable()
export class BlogPostService {
  private readonly http = inject(HttpClient);
  // Use proxy URL as primary, direct URL as fallback
  private readonly PROXY_API_URL = '/api/challenges/json/all-posts';
  private readonly DIRECT_API_URL = 'https://coderbyte.com/api/challenges/json/all-posts';
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

  // Cache using signals
  private readonly _cachedPosts = signal<CacheEntry<BlogPost[]> | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  // In-memory "database" for full post content as required
  public readonly varFiltersCg = new Map<number, BlogPost>();

  // Public signals
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly cachedPosts = computed(() => this._cachedPosts()?.data || []);
  readonly isCacheValid = computed(() => {
    const cache = this._cachedPosts();
    return cache ? Date.now() < cache.expiresAt : false;
  });

  /**
   * Fetches blog posts from API with caching
   */
  getPosts(): Observable<BlogPost[]> {
    // Check if cache is valid
    if (this.isCacheValid()) {
      console.log('Returning cached posts');
      return of(this.cachedPosts());
    }

    this._loading.set(true);
    this._error.set(null);

    // Try proxy first, then direct API if needed
    return this.tryApiRequest(this.PROXY_API_URL).pipe(
      catchError(() => {
        console.log('Proxy API failed, trying direct API...');
        return this.tryApiRequest(this.DIRECT_API_URL);
      }),
      catchError(error => {
        const errorMessage = `Unable to fetch blog posts. Please check your internet connection or try again later.`;
        this._error.set(errorMessage);
        console.error('All API attempts failed:', error);
        return of([]);
      }),
      tap(() => this._loading.set(false))
    );
  }

  /**
   * Helper method to try API request
   */
  private tryApiRequest(url: string): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(url).pipe(
      map(posts => this.transformPosts(posts)),
      tap(posts => {
        if (!posts || posts.length === 0) {
          throw new Error('No posts received from API');
        }

        // Cache the posts
        const cacheEntry: CacheEntry<BlogPost[]> = {
          data: posts,
          timestamp: Date.now(),
          expiresAt: Date.now() + this.CACHE_DURATION
        };
        this._cachedPosts.set(cacheEntry);

        // Populate the in-memory database
        this.populateInMemoryDatabase(posts);
        
        console.log(`Successfully cached ${posts.length} posts for ${this.CACHE_DURATION / 1000} seconds`);
      })
    );
  }

  /**
   * Transform API response to add computed properties
   */
  private transformPosts(posts: BlogPost[]): BlogPost[] {
    return posts.map(post => ({
      ...post,
      excerpt: post.body.length > 150 ? post.body.substring(0, 150) + '...' : post.body,
      author: `Author ${post.userId}`,
      publishedDate: new Date(post.created_at),
      readTime: Math.ceil(post.body.split(/\s+/).length / 200) || 1,
      tags: [],
      isBookmarked: false
    }));
  }

  /**
   * Gets a specific post by ID from the in-memory database
   */
  getPostById(id: number): BlogPost | undefined {
    return this.varFiltersCg.get(id);
  }

  /**
   * Gets all posts from cache (synchronous)
   */
  getCachedPosts(): BlogPost[] {
    return this.cachedPosts();
  }

  /**
   * Clears the cache manually
   */
  clearCache(): void {
    this._cachedPosts.set(null);
    this.varFiltersCg.clear();
    console.log('Cache cleared');
  }

  /**
   * Checks if cache exists and is valid
   */
  hasCachedData(): boolean {
    return this.isCacheValid();
  }

  /**
   * Gets cache expiration time
   */
  getCacheExpirationTime(): Date | null {
    const cache = this._cachedPosts();
    return cache ? new Date(cache.expiresAt) : null;
  }

  /**
   * Populates the in-memory database with full post content
   */
  private populateInMemoryDatabase(posts: BlogPost[]): void {
    this.varFiltersCg.clear();
    posts.forEach(post => {
      // Store full post content in the in-memory database
      this.varFiltersCg.set(post.id, {
        ...post,
        // Ensure we have the full content
        body: post.body || `Full content for post ${post.id}: ${post.title}. This is the detailed view of the blog post with all the information available.`
      });
    });
  }

  /**
   * Forces a refresh of the posts
   */
  refreshPosts(): Observable<BlogPost[]> {
    this.clearCache();
    return this.getPosts();
  }

  /**
   * Gets cache statistics
   */
  getCacheStats() {
    const cache = this._cachedPosts();
    return {
      hasCachedData: this.hasCachedData(),
      cacheSize: cache?.data.length || 0,
      cacheTimestamp: cache?.timestamp ? new Date(cache.timestamp) : null,
      expiresAt: cache?.expiresAt ? new Date(cache.expiresAt) : null,
      timeUntilExpiry: cache ? Math.max(0, cache.expiresAt - Date.now()) : 0
    };
  }
}