import {Component, computed, effect, inject, input} from '@angular/core';
import {
  finishedRatingValidator,
  noWhitespaceOnlyValidator,
  singleReadingShelfValidator, uniqueTagsValidator
} from '../../reading-list-validators';
import {ErrorStateMatcher} from '@angular/material/core';
import {
  AbstractControl, FormArray,
  FormBuilder,
  FormControl,
  FormGroupDirective,
  NgForm,
  ReactiveFormsModule, Validators
} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatSnackBar} from '@angular/material/snack-bar';
import {ReadingList, ShelfType} from '../../services/reading-list';
import {httpResource} from '@angular/common/http';
import {Work, Author} from '../../models/library.model';


//shows group level rating errors under the rating field when interacted with
class GroupErrorMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const groupError = Boolean(
      form?.form.hasError('ratingRequiredForFinished') ||
      form?.form.hasError('ratingNotAllowedForShelf')
    );
    const controlError = Boolean(control && control.invalid);
    const touched = Boolean(control?.touched || form?.submitted);
    return touched && (groupError || controlError);
  }
}
@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
  ],
  selector: 'app-reading-list-form-page',
  styleUrl: './reading-list-form-page.css',
  templateUrl: './reading-list-form-page.html',
})
export class ReadingListFormPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  readonly readingList = inject(ReadingList);

  //bound automatically from list/new/:bookId or list/:id/edit with withComponentInputBinding()
  readonly bookId = input<string>();
  readonly id = input<string>();

  readonly shelves: ShelfType[] = ['Want to Read', 'Reading', 'Finished', 'Did Not Finish'];
  readonly ratings = [1,2,3,4,5];
  readonly maxTags = 5;
  readonly ratingMatcher = new GroupErrorMatcher();

  readonly isEditMode = computed(() => Boolean(this.id()));

  readonly existingEntry = computed(() => {
    const entryId = this.id();
    return entryId ? this.readingList.getById(entryId) : undefined;
  });

  // prevents creating a duplicate entry when visiting the list/new/:bookId
  readonly alreadyOnList = computed(() => {
    if (this.isEditMode()) {
      return false;
    }
    const targetBookId = this.bookId()?.trim();
    return targetBookId ? this.readingList.hasBook(targetBookId) : false;
  });

  //in add mode fetch the work from Open Library using bookId
  readonly work = httpResource<Work>(() => {
    if (this.isEditMode() || this.alreadyOnList()) {
      return undefined;
    }
    const targetBookId = this.bookId()?.trim();
    return targetBookId ? `https://openlibrary.org/works/${targetBookId}.json` : undefined;
  });

  // chain author lookup once the work resolves
  readonly author = httpResource<Author>(() => {
    if (!this.work.hasValue()) {
      return undefined;
    }
    const authorKey = this.work.value()!.authors?.[0]?.author?.key;
    return authorKey ? `https://openlibrary.org${authorKey}.json` : undefined;
  });

  readonly form = this.fb.group(
    {
      shelf: this.fb.control<ShelfType>('Want to Read', {
        nonNullable: true,
        validators: [
          Validators.required,
          singleReadingShelfValidator(() => this.readingList.entries(), this.id()),
        ],
      }),
      rating: this.fb.control<number | null>(null, {
        validators: [Validators.min(1), Validators.max(5)],
      }),
      note: this.fb.control<string>('', {
        nonNullable: true,
        validators: [Validators.maxLength(500), noWhitespaceOnlyValidator],
      }),
      tags: this.fb.array<FormControl<string>>([], {
        validators: [uniqueTagsValidator],
      }),
    },
    { validators: [finishedRatingValidator] }
  );

  get tagsArray(): FormArray<FormControl<string>> {
    return this.form.controls.tags;
  }

  constructor() {
    //load existing entry values and pass the entry id so it can keep 'Reading' if on it
    effect(() => {
      const entry = this.existingEntry();
      if (!entry) {
        return;
      }

      this.form.controls.shelf.setValidators([
        Validators.required,
        singleReadingShelfValidator(() => this.readingList.entries(), entry.id),
      ]);
      this.form.controls.shelf.updateValueAndValidity({emitEvent: false});

      this.form.patchValue({
        shelf: entry.shelf,
        rating: entry.rating ?? null,
        note: entry.note ?? '',
      });

      this.tagsArray.clear();
      for (const tag of entry.tags) {
        this.tagsArray.push(this.createTagControl(tag));
      }
      this.form.updateValueAndValidity();
    });
  }
    private createTagControl(value = ''): FormControl<string> {
      return this.fb.control(value, {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(2), Validators.maxLength(20)],
      });
    }

    addTag(): void {
    if (this.tagsArray.length >= this.maxTags) {
      return;
    }
    this.tagsArray.push(this.createTagControl(''));
    }
    removeTag(index: number): void {
    this.tagsArray.removeAt(index);
    this.tagsArray.updateValueAndValidity();
    }

    previewTitle(): string {
    if (this.isEditMode()) {
      return this.existingEntry()?.title ?? 'Unknown Title';
    }
    return this.work.hasValue() ? this.work.value()!.title : 'Loading Title...';
    }
    previewAuthor(): string {
    if (this.isEditMode()) {
      return this.existingEntry()?.author || 'Unknown Author';
    }
    if (this.author.hasValue()) {
      return this.author.value()!.name;
    }
    return this.work.hasValue() ? 'Unknown Author' : 'Loading Author...';
    }

    previewCoverUrl(): string {
    const coverId = this.isEditMode()
      ? this.existingEntry()?.coverId
      : this.work.value()?.covers?.[0];

    return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg` : 'no-cover.png';
    }
    onSubmit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    const raw = this.form.getRawValue();
    const cleanedTags = raw.tags.map((tag) => tag.trim());
    const cleanedNote = raw.note.trim() ? raw.note : undefined;
    const normalizedRating = raw.shelf === 'Finished' ? (raw.rating ?? undefined) : undefined;

    if (this.isEditMode()) {
      const entry = this.existingEntry();
      if (!entry) {
        return;
      }
      //keeps id, bookId, and dateAdded intact while updating fields
      this.readingList.update(entry.id, {
        shelf: raw.shelf,
        rating: normalizedRating,
        note: cleanedNote,
        tags: cleanedTags,
      });

      this.snackBar.open(`Updated "${entry.title}"`, 'Close', { duration: 3000 });
      this.router.navigate(['/list']);
      return;
    }
    if (!this.work.hasValue() || !this.bookId()) {
      return;
    }

    const workData = this.work.value()!;
    const created = this.readingList.add({
      bookId: this.bookId()!,
      title: workData.title,
      author: this.author.hasValue() ? this.author.value()!.name : undefined,
      coverId: workData.covers?.[0],
      shelf: raw.shelf,
      rating: normalizedRating,
      note: cleanedNote,
      tags: cleanedTags,
    });

    this.snackBar.open(`Added "${created.title}" to your reading list`, 'Close', { duration: 3000 });
    this.router.navigate(['/list']);
    }
  }
