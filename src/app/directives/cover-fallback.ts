import { computed, Directive, input, signal } from '@angular/core';

@Directive({
  selector: 'img[appCoverFallback]',
  // Bind cover src, lazy loading, and error handling without ElementRef
  host: {
    '[src]': 'resolvedSrc()',
    loading: 'lazy',
    '(error)': 'onError()',
  },
})
export class CoverFallback {
  // Matches [appCoverFallback]="coverId" in templates
  readonly coverId = input<number | undefined>(undefined, { alias: 'appCoverFallback' });

  // Flips to true if the browser fires (error) on the image
  private readonly loadFailed = signal(false);

  // Uses medium Open Library cover when present, otherwise falls back to no-cover.png
  readonly resolvedSrc = computed(() => {
    const id = this.coverId();
    if (this.loadFailed() || id === undefined || id === null) {
      return 'no-cover.png';
    }
    return `https://covers.openlibrary.org/b/id/${id}-M.jpg`;
  });

  onError(): void {
    // Switch to fallback image if loading fails
    this.loadFailed.set(true);
  }
}
