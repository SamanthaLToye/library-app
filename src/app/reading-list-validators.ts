import {
  AbstractControl,
  FormArray,
  FormGroup,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';
import { ReadingListEntry } from './services/reading-list';

export function singleReadingShelfValidator(
  getEntries: () => ReadingListEntry[],
  currentEntryId?: string
): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (control.value !== 'Reading') {
      return null;
    }

    const anotherReadingBook = getEntries().some(
      (entry) => entry.shelf === 'Reading' && entry.id !== currentEntryId
    );
    return anotherReadingBook ? { duplicateReadingShelf: true } : null;
  };
}

// Group Validator rating (1..5) is required when shelf is 'Finished' and forbidden on other shelves
export function finishedRatingValidator(group: AbstractControl): ValidationErrors | null {
  const form = group as FormGroup;
  const shelf = form.get('shelf')?.value;
  const rating = form.get('rating')?.value;

  const hasRating = rating !== null && rating !== undefined && rating !== '';

  if (shelf === 'Finished' && !hasRating) {
    return { ratingRequiredForFinished: true };
  }
  if (shelf !== 'Finished' && hasRating) {
    return { ratingNotAllowedForShelf: true };
  }
  return null;
}

// Allow empty/undefined notes, but reject strings made only of spaces/whitespace
export function noWhitespaceOnlyValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string | null | undefined;
  if (!value) {
    return null;
  }

  return value.trim().length === 0 ? { whitespaceOnly: true } : null;
}

// FormArray Validator rejects duplicate tags ignoring case and surrounding spaces
export function uniqueTagsValidator(control: AbstractControl): ValidationErrors | null {
  const array = control as FormArray;
  const seen = new Set<string>();

  for (const item of array.controls) {
    const raw = ((item.value as string) ?? '').trim().toLowerCase();
    if (!raw) {
      continue;
    }
    if (seen.has(raw)) {
      return { duplicateTag: true };
    }
    seen.add(raw);
  }
  return null;
}
