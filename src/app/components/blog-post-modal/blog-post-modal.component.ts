import { Component, Input, Output, EventEmitter, computed, inject, ElementRef, ViewChild } from '@angular/core';
import { BlogPost } from '../../interfaces/blog-post.interface';
import { BookmarkService } from '../../services/bookmark.service';

@Component({
  selector: 'app-blog-post-modal',
  templateUrl: './blog-post-modal.component.html',
  styleUrl: './blog-post-modal.component.css'
})
export class BlogPostModalComponent {
  private readonly bookmarkService = inject(BookmarkService);

  @Input({ required: true }) isOpen!: () => boolean;
  @Input({ required: true }) post!: () => BlogPost | null;
  @Output() close = new EventEmitter<void>();

  @ViewChild('modalContent') modalContent!: ElementRef<HTMLDivElement>;

  readonly isBookmarked = computed(() => {
    const currentPost = this.post();
    return currentPost ? this.bookmarkService.isBookmarked(currentPost.id) : false;
  });

  readonly formattedDate = computed(() => {
    const currentPost = this.post();
    if (!currentPost) return '';
    
    try {
      return new Date(currentPost.created_at).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return currentPost.created_at;
    }
  });

  onClose(): void {
    this.close.emit();
  }

  onOverlayClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  onToggleBookmark(): void {
    const currentPost = this.post();
    if (currentPost) {
      this.bookmarkService.toggleBookmark(currentPost.id);
    }
  }
}