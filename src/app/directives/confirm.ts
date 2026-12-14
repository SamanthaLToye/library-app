import { Directive, inject, input, output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialog } from '../components/confirm-dialog/confirm-dialog';

@Directive({
  selector: 'button[appConfirm]',
  host: {
    '(click)': 'openDialog()',
  },
})
export class Confirm {
  private readonly dialog = inject(MatDialog);

  // Receives message from [appConfirm]="'...'"
  readonly message = input.required<string>({ alias: 'appConfirm' });

  // Only emits when the user explicitly clicks Confirm
  readonly confirmed = output<void>();

  openDialog(): void {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      data: this.message(),
    });

    dialogRef.afterClosed().subscribe((result) => {
      // Escape or clicking outside returns undefined; Cancel returns false
      if (result === true) {
        this.confirmed.emit();
      }
    });
  }
}

