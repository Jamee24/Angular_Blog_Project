# Angular 17 Blog System

A modern, responsive blog application built with Angular 17 featuring module-based architecture, signals, and advanced caching mechanisms.

## 🚀 Features

### Core Functionality
- **Fetch & Display Blog Posts** from [Coderbyte API](http://coderbyte.com/api/challenges/json/all-posts)
- **Intelligent Caching** with 5-minute cache duration and automatic invalidation
- **Advanced Search** through post titles and content with real-time filtering
- **Dynamic Sorting** by title, date created, or ID (ascending/descending)
- **Responsive Modal** for detailed post viewing
- **Bookmark System** with localStorage persistence and export functionality
- **Mobile-First Design** with responsive layouts for all screen sizes

### Angular 17 Modern Features
- ✅ **Module-Based Architecture** - Traditional NgModule with proper dependency injection
- ✅ **Signals** - Reactive state management throughout the application
- ✅ **inject()** function - Modern dependency injection
- ✅ **HttpClient** - Traditional HTTP implementation with module imports
- ✅ **Control Flow Syntax** - @if, @for, @else statements
- ✅ **Computed Signals** - Reactive derived state
- ✅ **RouterModule** - Traditional routing configuration

## 🏗️ Architecture

### Module Structure
```
src/app/
├── app.module.ts                # Main application module
├── components/
│   ├── blog-post-list/          # Main list component with filtering
│   ├── blog-post-item/          # Individual post display
│   └── blog-post-modal/         # Post detail modal
├── services/
│   ├── blog-post.service.ts     # API calls & caching logic
│   └── bookmark.service.ts      # Bookmark management
├── interfaces/
│   └── blog-post.interface.ts   # TypeScript interfaces
└── app.component.ts             # Root application component
```

### Service Layer

#### BlogPostService
- **Caching Strategy**: 5-minute cache with timestamp validation
- **In-Memory Database**: `varFiltersCg` Map for full post content
- **Signal-Based State**: Loading, error, and cache status
- **HTTP with Fetch**: Modern Angular 17 HTTP client

#### BookmarkService  
- **localStorage Integration**: Persistent bookmark storage
- **Signal-Based Reactivity**: Real-time UI updates
- **Export/Import**: JSON-based bookmark management
- **Effect-Based Auto-Save**: Automatic persistence

### Key Technical Implementations

#### Signals Usage
```typescript
// Reactive state management
readonly posts = signal<BlogPost[]>([]);
readonly loading = signal(false);
readonly searchTerm = signal('');

// Computed derived state
readonly filteredPosts = computed(() => {
  const search = this.searchTerm().toLowerCase();
  return this.posts().filter(post => 
    post.title.toLowerCase().includes(search) ||
    post.body.toLowerCase().includes(search)
  );
});
```

#### Modern Dependency Injection
```typescript
// Using inject() instead of constructor injection
export class BlogPostService {
  private readonly http = inject(HttpClient);
  
  // Signal-based cache management
  private readonly _cachedPosts = signal<CacheEntry<BlogPost[]> | null>(null);
}
```

#### Standalone Components
```typescript
@Component({
  selector: 'app-blog-post-item',
  standalone: true,
  imports: [CommonModule],
  template: `...`
})
export class BlogPostItemComponent {
  // Signal inputs and computed properties
  @Input({ required: true }) post!: () => BlogPost;
  readonly isBookmarked = computed(() => 
    this.bookmarkService.isBookmarked(this.post().id)
  );
}
```

## 🛠️ Development Setup

### Prerequisites
- Node.js (v18.13.0 or higher)
- npm (v8.19.3 or higher)
- Angular CLI (v17.0.0 or higher)

### Installation & Running

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Development Server**
   ```bash
   npm start
   # or
   ng serve
   ```
   
   Navigate to `http://localhost:4200`. The application will automatically reload when you change source files.

3. **Build for Production**
   ```bash
   npm run build
   # or
   ng build
   ```
   
   Build artifacts will be stored in the `dist/` directory.

### Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm run watch` - Build in watch mode
- `npm test` - Execute unit tests via Karma
- `npm run lint` - Run linting

## 🎯 Usage Guide

### Basic Operations

1. **View Posts**: Posts are automatically loaded and displayed on application start
2. **Search**: Use the search input to filter posts by title or content
3. **Sort**: Choose sorting criteria (title, date, ID) and direction (ascending/descending)
4. **Bookmark**: Click the star icon on any post to bookmark it
5. **View Details**: Click "Read More" or post title to open the detailed modal
6. **Filter Bookmarks**: Use the "Bookmarked" filter to show only saved posts

### Advanced Features

#### Cache Management
- **Automatic**: Posts are cached for 5 minutes
- **Manual Refresh**: Click the refresh button in the header
- **Cache Status**: Real-time cache expiration display

#### Bookmark Management
- **Export**: Click "Export Bookmarks" to download as JSON
- **Import**: Programmatically import bookmark data
- **Statistics**: View bookmark count and storage stats

#### Responsive Design
- **Mobile**: Optimized touch interface with collapsible controls
- **Tablet**: Balanced layout with accessible navigation
- **Desktop**: Full feature set with hover interactions

## 🔧 Caching Implementation

### Cache Strategy
The application implements a sophisticated caching mechanism:

```typescript
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

// Cache validation
readonly isCacheValid = computed(() => {
  const cache = this._cachedPosts();
  return cache ? Date.now() < cache.expiresAt : false;
});
```

### Cache Features
- **Time-based Expiration**: 5-minute cache duration
- **Automatic Validation**: Computed signals check cache validity
- **Manual Control**: Cache refresh and clear functionality
- **Statistics**: Real-time cache status and expiration tracking

## 📱 Responsive Design

### Breakpoints
- **Mobile**: ≤ 576px - Single column, touch-optimized
- **Tablet**: 577px - 992px - Adapted layouts with simplified navigation
- **Desktop**: ≥ 993px - Full feature set with optimal spacing

### Design Principles
- **Mobile-First**: Progressive enhancement from mobile base
- **Touch-Friendly**: 44px minimum touch targets
- **Accessible**: WCAG 2.1 AA compliant interactions
- **Performance**: Optimized for low-bandwidth scenarios

## 🏆 Best Practices Implemented

### Angular 17 Patterns
- **Standalone Architecture**: Eliminates NgModule complexity
- **Signal-Based Reactivity**: Reduces change detection overhead
- **Functional Providers**: Modern service configuration
- **Control Flow Templates**: Improved template syntax

### Performance Optimizations
- **OnPush Strategy**: Optimized change detection (implicit with signals)
- **Computed Signals**: Efficient derived state calculations
- **HTTP Caching**: Reduces API calls and improves responsiveness
- **Lazy Loading**: Prepared for future route-based code splitting

### Code Quality
- **TypeScript Strict Mode**: Enhanced type safety
- **Interface-Driven Design**: Clear contracts between components
- **Pure Functions**: Predictable, testable logic
- **Error Handling**: Comprehensive error states and user feedback

## 🔒 Data Management

### varFiltersCg Implementation
As required, the `varFiltersCg` variable serves as an in-memory database:

```typescript
// In BlogPostService
public readonly varFiltersCg = new Map<number, BlogPost>();

// Populated when posts are fetched
private populateInMemoryDatabase(posts: BlogPost[]): void {
  this.varFiltersCg.clear();
  posts.forEach(post => {
    this.varFiltersCg.set(post.id, {
      ...post,
      body: post.body || `Full content for post ${post.id}`
    });
  });
}
```

### Bookmark Persistence
Bookmarks are stored in localStorage with automatic synchronization:

```typescript
// Automatic persistence with effects
constructor() {
  effect(() => {
    this.saveBookmarksToStorage();
  });
}
```

## 🚦 Error Handling

### Service Level
- **HTTP Errors**: Graceful error handling with user-friendly messages
- **Cache Errors**: Fallback to empty state with retry options
- **Storage Errors**: Silent fallback with console logging

### Component Level
- **Loading States**: Spinner animations during data fetching
- **Error States**: Clear error messages with retry buttons
- **Empty States**: Helpful guidance when no data is available

## 🎨 Styling & Theming

### CSS Architecture
- **Component Scoped**: Isolated component styles
- **Global Utilities**: Shared utility classes
- **Responsive Grid**: Flexible layout system
- **CSS Custom Properties**: Theme-ready color system

### Design System
- **Typography**: System font stack with optimized readability
- **Color Palette**: Accessible color combinations
- **Spacing Scale**: Consistent 8px grid system
- **Animation**: Smooth transitions with reduced motion support

## 🧪 Testing Strategy

### Unit Testing
- **Component Testing**: Angular Testing Library patterns
- **Service Testing**: Isolated unit tests for business logic
- **Signal Testing**: Reactive state testing patterns

### Integration Testing
- **Component Integration**: Multi-component interaction testing
- **Service Integration**: HTTP client and storage testing
- **E2E Ready**: Prepared for Cypress/Playwright implementation

## 🔮 Future Enhancements

### Planned Features
- **Routing**: Multi-page navigation with Angular Router
- **Authentication**: User accounts and personalized bookmarks
- **Comments**: Interactive discussion system
- **Search API**: Server-side search with pagination
- **PWA**: Offline functionality and app installation

### Technical Improvements
- **SSR/SSG**: Angular Universal server-side rendering
- **Micro-frontends**: Modular architecture with Module Federation
- **GraphQL**: Efficient data fetching with Apollo Client
- **Web Workers**: Background processing for large datasets

## 📊 Performance Metrics

### Target Metrics
- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Time to Interactive**: < 3.0s
- **Cumulative Layout Shift**: < 0.1

### Optimization Techniques
- **Bundle Splitting**: Automatic code splitting with Angular CLI
- **Tree Shaking**: Dead code elimination
- **Image Optimization**: WebP format with fallbacks
- **Critical CSS**: Above-the-fold style inlining

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Built with ❤️ using Angular 17**