import { Component, Input, Output, EventEmitter, computed, signal, inject } from '@angular/core';
import { BlogPost, SortField, SortDirection, SortOptions } from '../../interfaces/blog-post.interface';
import { BookmarkService } from '../../services/bookmark.service';

@Component({
  selector: 'app-blog-post-list',
  templateUrl: './blog-post-list.component.html',
  styleUrl: './blog-post-list.component.css'
})
export class BlogPostListComponent {
  private readonly bookmarkService = inject(BookmarkService);

  @Input({ required: true }) posts!: () => BlogPost[];
  @Input() loading = signal(false);
  @Input() error = signal<string | null>(null);
  @Output() postClick = new EventEmitter<BlogPost>();
  @Output() retry = new EventEmitter<void>();

  // Filter and sort state
  readonly searchTerm = signal('');
  readonly sortOptions = signal<SortOptions>({
    field: 'created_at',
    direction: 'desc'
  });
  readonly showBookmarksOnly = signal(false);
  readonly itemsPerPage = signal(20);
  readonly currentPage = signal(1);

  // Computed values
  readonly bookmarkCount = computed(() => this.bookmarkService.bookmarkedCount());

  readonly filteredPosts = computed(() => {
    let filtered = [...this.posts()];

    // Apply search filter
    const search = this.searchTerm().toLowerCase().trim();
    if (search) {
      filtered = filtered.filter(post =>
        post.title.toLowerCase().includes(search) ||
        post.body.toLowerCase().includes(search)
      );
    }

    // Apply bookmark filter
    if (this.showBookmarksOnly()) {
      filtered = filtered.filter(post =>
        this.bookmarkService.isBookmarked(post.id)
      );
    }

    // Apply sorting
    const sort = this.sortOptions();
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sort.field) {
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case 'created_at':
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        case 'id':
          aValue = a.id;
          bValue = b.id;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sort.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sort.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  });

  readonly displayedPosts = computed(() => {
    const filtered = this.filteredPosts();
    const itemsPerPage = this.itemsPerPage();
    const currentPage = this.currentPage();
    return filtered.slice(0, itemsPerPage * currentPage);
  });

  onSearchChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm.set(target.value);
    this.currentPage.set(1); // Reset pagination
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.currentPage.set(1);
  }

  onSortFieldChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const currentSort = this.sortOptions();
    this.sortOptions.set({
      ...currentSort,
      field: target.value as SortField
    });
    this.currentPage.set(1);
  }

  toggleSortDirection(): void {
    const currentSort = this.sortOptions();
    this.sortOptions.set({
      ...currentSort,
      direction: currentSort.direction === 'asc' ? 'desc' : 'asc'
    });
    this.currentPage.set(1);
  }

  toggleBookmarksFilter(): void {
    this.showBookmarksOnly.set(!this.showBookmarksOnly());
    this.currentPage.set(1);
  }

  clearAllFilters(): void {
    this.searchTerm.set('');
    this.showBookmarksOnly.set(false);
    this.sortOptions.set({
      field: 'created_at',
      direction: 'desc'
    });
    this.currentPage.set(1);
  }

  loadMore(): void {
    this.currentPage.update(page => page + 1);
  }

  onPostClick(post: BlogPost): void {
    this.postClick.emit(post);
  }

  onRetry(): void {
    this.retry.emit();
  }
}