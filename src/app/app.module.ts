import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';
import { BlogPostListComponent } from './components/blog-post-list/blog-post-list.component';
import { BlogPostItemComponent } from './components/blog-post-item/blog-post-item.component';
import { BlogPostModalComponent } from './components/blog-post-modal/blog-post-modal.component';

import { BlogPostService } from './services/blog-post.service';
import { BookmarkService } from './services/bookmark.service';

const routes: Routes = [
  { path: '', redirectTo: '/posts', pathMatch: 'full' },
  { path: 'posts', component: BlogPostListComponent },
  { path: '**', redirectTo: '/posts' }
];

@NgModule({
  declarations: [
    AppComponent,
    BlogPostListComponent,
    BlogPostItemComponent,
    BlogPostModalComponent
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forRoot(routes)
  ],
  providers: [
    BlogPostService,
    BookmarkService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }