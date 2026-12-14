import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { ReadingList } from './services/reading-list';

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  // Exposes readingList.count() to the navigation bar
  readonly readingList = inject(ReadingList);
  protected readonly title = signal('library-app');
}

