import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { Location, LocationRequest } from '../locations.models';

export interface LocationFormDialogData {
  mode: 'create' | 'edit';
  location: Location | null;
}

@Component({
  selector: 'app-location-form-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './location-form-dialog.component.html',
  styleUrl: './location-form-dialog.component.scss'
})
export class LocationFormDialogComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<LocationFormDialogComponent, LocationRequest>);
  readonly data = inject<LocationFormDialogData>(MAT_DIALOG_DATA);

  readonly form = this.fb.nonNullable.group({
    hertzLocationCode: [
      { value: this.data.location?.hertzLocationCode ?? '', disabled: this.data.mode === 'edit' },
      Validators.required
    ],
    displayName: [this.data.location?.displayName ?? '', Validators.required],
    timeZone: [this.data.location?.timeZone ?? '', Validators.required]
  });

  submit(): void {
    if (this.form.invalid) {
      return;
    }
    this.dialogRef.close({
      hertzLocationCode: this.data.location?.hertzLocationCode ?? this.form.getRawValue().hertzLocationCode,
      displayName: this.form.getRawValue().displayName,
      timeZone: this.form.getRawValue().timeZone
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
