import {Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';
import {ReadingList, ReadingListEntry } from '../../services/reading-list';

@Component({
  imports: [RouterLink, MatCardModule, MatButtonModule],
  selector: 'app-reading-list-page',
  styleUrl: './reading-list-page.css',
  templateUrl: './reading-list-page.html',
})
export class ReadingListPage {
  readonly readingList = inject(ReadingList);

  coverUrl(entry: ReadingListEntry): string {
    return entry.coverId
    ? `https://covers.openlibrary.org/b/id/${entry.coverId}-M.jpg`
      : 'no-cover.png';
  }

  removeBook(id: string): void {
    this.readingList.remove(id);
  }
}
