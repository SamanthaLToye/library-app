import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'authors',
})
export class AuthorsPipe implements PipeTransform {
  transform(authors: readonly string[] | null | undefined): string {
    // Remove empty or whitespace-only entries
    const list = (authors ?? []).map((name) => name.trim()).filter(Boolean);

    if (list.length === 0) {
      return 'Unknown author';
    }
    if (list.length === 1) {
      return list[0];
    }
    if (list.length === 2) {
      return `${list[0]} and ${list[1]}`;
    }

    // 3 or more authors: first author + count of remaining authors
    const remaining = list.length - 1;
    const label = remaining === 1 ? 'other' : 'others';
    return `${list[0]} and ${remaining} ${label}`;
  }
}

