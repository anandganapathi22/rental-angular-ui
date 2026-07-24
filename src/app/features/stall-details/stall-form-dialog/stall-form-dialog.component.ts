import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { RentalChangeRequest, StallDetail } from '../stall-details.models';

export interface StallFormDialogData {
  mode: 'create' | 'edit';
  stall: StallDetail | null;
}

@Component({
  selector: 'app-stall-form-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './stall-form-dialog.component.html',
  styleUrl: './stall-form-dialog.component.scss'
})
export class StallFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<StallFormDialogComponent, RentalChangeRequest>);
  readonly data = inject<StallFormDialogData>(MAT_DIALOG_DATA);

  readonly form = this.fb.nonNullable.group({
    customerName: [
      { value: this.data.stall?.customerName ?? '', disabled: this.data.mode === 'edit' },
      Validators.required
    ],
    oneClub: [{ value: this.data.stall?.oneClub ?? '', disabled: this.data.mode === 'edit' }],
    stall: [this.data.stall?.stall ?? '', Validators.required],
    ra: [this.data.stall?.ra ?? ''],
    arrivalDate: [this.data.stall?.arrivalDate ?? ''],
    arrivalTime: [this.data.stall?.arrivalTime ?? '']
  });

  submit(): void {
    if (this.form.invalid) {
      return;
    }
    const raw = this.form.getRawValue();
    this.dialogRef.close({
      action: this.data.mode === 'create' ? 'add' : 'update',
      customerName: raw.customerName,
      oneClub: raw.oneClub,
      stall: raw.stall,
      ra: raw.ra,
      arrivalDate: raw.arrivalDate,
      arrivalTime: raw.arrivalTime
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
