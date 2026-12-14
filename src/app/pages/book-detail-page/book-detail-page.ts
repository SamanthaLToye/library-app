import {Component, inject, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';
import {httpResource} from '@angular/common/http';
import {Author, Work} from '../../models/library.model';
import {ReadingList} from '../../services/reading-list';

@Component({
  imports: [RouterLink, MatCardModule, MatButtonModule],
  selector: 'app-book-detail-page',
  styleUrl: './book-detail-page.css',
  templateUrl: './book-detail-page.html',
})
export class BookDetailPage {
  readonly readingList = inject(ReadingList);
  //binds automatically to :id from /books/:id with withComponentInputBinding()
  readonly id = input.required<string>();

  //Step 1: fetch work details from Open Library using the route id signal
  readonly work = httpResource<Work>(() => {
    const bookId = this.id()?.trim();
    if (!bookId) {
      return undefined; //stays idle if no id is present
    }
    return `https://openlibrary.org/works/${bookId}.json`;
  });

  //Step 2: Chain author lookup once work resolves with an author key
  readonly author = httpResource<Author>(() => {
    if (!this.work.hasValue()) {
      return undefined; // wait until work data is available
    }
    const authorKey = this.work.value()!.authors?.[0]?.author?.key;
    if (!authorKey) {
      return undefined; // skip if the work lists no author reference
    }

    //authorKey already starts with "/authors/..."
    return `https://openlibrary.org${authorKey}.json`;
  });

  // Handles both string and { value: string } descriptions from Open Library
  descriptionText(): string {
    if (!this.work.hasValue()) {
      return '';
    }
    const desc = this.work.value()!.description;
    if (!desc) {
      return 'No description available.';
    }
    return typeof desc === 'string' ? desc : desc.value;
  }

  // Uses the first cover Id when available
  coverUrl(): string {
    if (!this.work.hasValue()) {
      return 'no-cover.png';
    }
    const coverId = this.work.value()!.covers?.[0];
    return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : 'no-cover.png';
  }
}
