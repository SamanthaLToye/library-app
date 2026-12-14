import { computed, Injectable, signal, effect } from '@angular/core';

export type ShelfType = 'Want to Read' | 'Reading' | 'Finished' | 'Did Not Finish';
export interface ReadingListEntry {
  id: string;
  bookId: string;
  title: string;
  author?: string;
  coverId?: number;
  shelf: ShelfType;
  rating?: number;
  note?: string;
  tags: string[];
  dateAdded: string;
}

export type NewReadingListEntry = Omit<ReadingListEntry,  'id' | 'dateAdded'>;

const STORAGE_KEY = 'mad307_reading_list_v1';
@Injectable({
  providedIn: 'root',
})
export class ReadingList {
  private readonly _entries = signal<ReadingListEntry[]>(this.loadFromStorage());

  //components read the signals directly
  readonly entries = this._entries.asReadonly();
  readonly count = computed(() => this._entries().length);

  getById(id: string): ReadingListEntry | undefined {
    return this._entries().find((e) => e.id === id);
  }

  getByBookId(bookId: string): ReadingListEntry | undefined {
    return this._entries().find((e) => e.bookId === bookId);
  }
  hasBook(bookId: string): boolean {
    return this._entries().some((e) => e.bookId === bookId);
  }
  constructor() {
    // Runs whenever _entries changes (add, update, remove)
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._entries()));
      } catch {
        // Ignore storage or private errors
      }
    });
  }

  add(entry: NewReadingListEntry): ReadingListEntry {
    //avoid duplicate entries for the same book id
    const existing = this.getByBookId(entry.bookId);
    if (existing) {
    return existing;
    }
    const created: ReadingListEntry = {
      ...entry,
        id: crypto.randomUUID(),
        dateAdded: new Date().toISOString(),
    };
    this.updateEntries([...this._entries(), created]);
    return created;
  }
  update(
    id: string,
    changes: Partial<Omit<ReadingListEntry, 'id' | 'bookId' | 'dateAdded'>>
  ): void {
    const next = this._entries().map((entry) =>
    entry.id === id ? { ...entry, ...changes } : entry
    );
    this.updateEntries(next);
  }
  remove(id: string): void {
    this.updateEntries(this._entries().filter((entry) => entry.id !== id));
  }

  private updateEntries(next: ReadingListEntry[]): void {
    this._entries.set(next);
  }

  private loadFromStorage(): ReadingListEntry[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
}
