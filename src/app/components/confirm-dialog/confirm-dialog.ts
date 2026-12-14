import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

@Component({
  imports: [MatDialogModule, MatButtonModule],
  selector: 'app-confirm-dialog',
  template: `
    <h2 mat-dialog-title>Confirm</h2>
    <mat-dialog-content>
      <p>{{ message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <!-- Closing with false or pressing Escape / backdrop does not confirm -->
      <button matButton type="button" (click)="dialogRef.close(false)">Cancel</button>
      <button matButton="filled" type="button" (click)="dialogRef.close(true)">Confirm</button>
    </mat-dialog-actions>
  `,
})
export class ConfirmDialog {
  readonly dialogRef = inject(MatDialogRef<ConfirmDialog>);
  // Receives the confirmation message passed via data in MatDialog.open()
  readonly message = inject<string>(MAT_DIALOG_DATA);
}
