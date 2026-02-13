import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { BlogPost } from './interfaces/blog-post.interface';
import { BlogPostService } from './services/blog-post.service';
import { BookmarkService } from './services/bookmark.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  private readonly blogPostService = inject(BlogPostService);
  private readonly bookmarkService = inject(BookmarkService);

  // State signals
  readonly posts = signal<BlogPost[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly selectedPost = signal<BlogPost | null>(null);
  readonly isModalOpen = signal(false);
  readonly showDebugPanel = signal(false);

  // Computed values
  readonly bookmarkCount = computed(() => this.bookmarkService.bookmarkedCount());
  readonly cacheStats = computed(() => this.blogPostService.getCacheStats());

  ngOnInit(): void {
    this.loadPosts();
  }

  loadPosts(): void {
    this.loading.set(true);
    this.error.set(null);

    this.blogPostService.getPosts().subscribe({
      next: (posts) => {
        this.posts.set(posts);
        this.loading.set(false);
        console.log(`Loaded ${posts.length} blog posts`);
      },
      error: (error) => {
        const errorMessage = `Failed to load posts: ${error.message}`;
        this.error.set(errorMessage);
        this.loading.set(false);
        console.error(errorMessage, error);
      }
    });
  }

  refreshPosts(): void {
    this.blogPostService.refreshPosts().subscribe({
      next: (posts) => {
        this.posts.set(posts);
        console.log(`Refreshed with ${posts.length} blog posts`);
      },
      error: (error) => {
        const errorMessage = `Failed to refresh posts: ${error.message}`;
        this.error.set(errorMessage);
        console.error(errorMessage, error);
      }
    });
  }

  openPostModal(post: BlogPost): void {
    // Get the full post content from the in-memory database
    const fullPost = this.blogPostService.getPostById(post.id);
    this.selectedPost.set(fullPost || post);
    this.isModalOpen.set(true);
    
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.selectedPost.set(null);
    this.isModalOpen.set(false);
    
    // Restore body scroll
    document.body.style.overflow = 'auto';
  }

  clearCache(): void {
    this.blogPostService.clearCache();
    this.posts.set([]);
    console.log('Cache cleared');
  }

  exportBookmarks(): void {
    const bookmarksJson = this.bookmarkService.exportBookmarks();
    const blob = new Blob([bookmarksJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `blog-bookmarks-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    console.log('Bookmarks exported');
  }

  showStats(): void {
    const stats = {
      posts: this.posts().length,
      bookmarks: this.bookmarkService.bookmarkedCount(),
      cache: this.blogPostService.getCacheStats(),
      bookmarkStats: this.bookmarkService.getStorageStats()
    };
    
    alert(`Application Statistics:\n${JSON.stringify(stats, null, 2)}`);
  }

  toggleDebugPanel(): void {
    this.showDebugPanel.update(show => !show);
  }

  getCacheExpiryText(timeUntilExpiry: number): string {
    if (timeUntilExpiry <= 0) return 'expired';
    
    const minutes = Math.floor(timeUntilExpiry / 60000);
    const seconds = Math.floor((timeUntilExpiry % 60000) / 1000);
    
    if (minutes > 0) {
      return `in ${minutes}m ${seconds}s`;
    }
    return `in ${seconds}s`;
  }

  getDebugInfo() {
    return {
      postsCount: this.posts().length,
      bookmarksCount: this.bookmarkService.bookmarkedCount(),
      isModalOpen: this.isModalOpen(),
      loading: this.loading(),
      error: this.error(),
      selectedPostId: this.selectedPost()?.id,
      cacheStats: this.blogPostService.getCacheStats(),
      timestamp: new Date().toISOString()
    };
  }
}