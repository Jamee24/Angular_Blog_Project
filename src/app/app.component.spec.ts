import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { BlogPost } from './interfaces/blog-post.interface';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AppModule,
        HttpClientTestingModule,
        FormsModule
      ]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should initialize with empty posts array', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.posts()).toEqual([]);
  });

  it('should have modal initially closed', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.isModalOpen()).toBe(false);
  });

  it('should open modal when openPostModal is called', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const mockPost: BlogPost = {
      userId: 1,
      id: 1,
      title: 'Test Post',
      body: 'Test content',
      created_at: '2024-01-01'
    };

    app.openPostModal(mockPost);
    expect(app.isModalOpen()).toBe(true);
    expect(app.selectedPost()).toEqual(mockPost);
  });

  it('should close modal when closeModal is called', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    
    app.closeModal();
    expect(app.isModalOpen()).toBe(false);
    expect(app.selectedPost()).toBeNull();
  });
});