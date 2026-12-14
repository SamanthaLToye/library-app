import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'books', pathMatch: 'full' },
  { path: 'books', loadComponent: () =>
      import('./pages/search-page/search-page').then((m) => m.SearchPage),
  },
  { path: 'books/:id',
  loadComponent: () =>
  import('./pages/book-detail-page/book-detail-page').then((m) => m.BookDetailPage),
  },
  { path: 'list',
  loadComponent: () =>
  import('./pages/reading-list-page/reading-list-page').then((m) => m.ReadingListPage),
  },
  { path: 'list/new/:bookId',
  loadComponent: () =>
  import('./pages/reading-list-form-page/reading-list-form-page').then(
    (m) => m.ReadingListFormPage
  ),
  },
  { path: 'list/:id/edit',
  loadComponent: () =>
  import('./pages/reading-list-form-page/reading-list-form-page').then(
    (m) => m.ReadingListFormPage
  ),
  },
  { path: '**', redirectTo: 'books' },
];
