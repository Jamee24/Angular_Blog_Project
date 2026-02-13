import { Component, Input, Output, EventEmitter, computed, inject } from '@angular/core';
import { BlogPost } from '../../interfaces/blog-post.interface';
import { BookmarkService } from '../../services/bookmark.service';

@Component({
  selector: 'app-blog-post-item',
  templateUrl: './blog-post-item.component.html',
  styleUrl: './blog-post-item.component.css'
})
export class BlogPostItemComponent {
  private readonly bookmarkService = inject(BookmarkService);

  @Input({ required: true }) post!: BlogPost;
  @Output() postClick = new EventEmitter<BlogPost>();

  readonly isBookmarked = computed(() => 
    this.bookmarkService.isBookmarked(this.post.id)
  );

  readonly formattedDate = computed(() => {
    const dateStr = this.post.created_at;
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  });

  readonly truncatedBody = computed(() => {
    const body = this.post.body || '';
    const maxLength = 150;
    return body.length > maxLength 
      ? body.substring(0, maxLength) + '...'
      : body;
  });

  getAuthor(): string {
    return this.post.author || `Author ${this.post.userId}`;
  }

  getReadTime(): number {
    const wordsPerMinute = 200;
    const wordCount = this.post.body.split(/\s+/).length;
    return Math.ceil(wordCount / wordsPerMinute) || 1;
  }

  onPostClick(): void {
    this.postClick.emit(this.post);
  }

  onToggleBookmark(event: Event): void {
    event.stopPropagation();
    this.bookmarkService.toggleBookmark(this.post.id);
  }
}