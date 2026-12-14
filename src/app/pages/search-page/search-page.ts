import { Component, signal, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { httpResource } from '@angular/common/http';
import { SearchDoc, SearchResult } from '../../models/library.model';
import {ReadingList} from '../../services/reading-list';

export type SortMode = 'relevance' | 'new' | 'old';
@Component({
  imports: [
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatButtonModule,
    MatPaginatorModule,
  ],
  selector: 'app-search-page',
  styleUrl: './search-page.css',
  templateUrl: './search-page.html',
})
export class SearchPage {
  readonly readingList = inject(ReadingList);

  readonly query = signal('');
  readonly sort = signal<SortMode>('relevance');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(20);

  readonly results = httpResource<SearchResult>(() => {
  const trimmed = this.query().trim();
  if (trimmed.length < 2) {
    return undefined;
}
  const params: Record<string, string | number> = {
    q: trimmed,
    page: this.pageIndex() + 1,
    limit: this.pageSize(),
    fields: 'key,title,author_name,first_publish_year,cover_i,edition_count',
  }
  if (this.sort() !== 'relevance') {
    params['sort'] = this.sort();
  }
  return {
    url: 'https://openlibrary.org/search.json',
    params,
  };
});
  onQueryChange(value: string): void {
    this.query.set(value);
    this.pageIndex.set(0);
}
  onSortChange(value: SortMode): void {
    this.sort.set(value);
    this.pageIndex.set(0);
}
  onPageChange(event: PageEvent):void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
}
  bookId(doc: SearchDoc): string {
    return doc.key.replace(/^\/works\//, '');
}
  coverUrl(coverId?: number): string {
    return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : 'no-cover.png';
}
}
