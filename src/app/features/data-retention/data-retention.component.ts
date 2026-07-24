import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { extractErrorMessage } from '../../core/http/error-message';
import { Location } from '../locations/locations.models';
import { LocationsService } from '../locations/locations.service';
import { StallDetail } from '../stall-details/stall-details.models';
import { DataRetentionService } from './data-retention.service';

@Component({
  selector: 'app-data-retention',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTableModule
  ],
  templateUrl: './data-retention.component.html',
  styleUrl: './data-retention.component.scss'
})
export class DataRetentionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly dataRetentionService = inject(DataRetentionService);
  private readonly locationsService = inject(LocationsService);
  private readonly snackBar = inject(MatSnackBar);

  readonly locations = signal<Location[]>([]);
  readonly locationsLoading = signal(true);

  readonly purging = signal(false);
  readonly error = signal<string | null>(null);
  readonly deleted = signal<StallDetail[] | null>(null);
  readonly displayedColumns = ['customerName', 'stall', 'arrivalDate', 'arrivalTime'];

  readonly form = this.fb.nonNullable.group({
    locationId: ['', Validators.required],
    timeIntervalMinutes: ['', [Validators.required, Validators.pattern(/^[0-9]+$/)]]
  });

  constructor() {
    this.locationsService.list().subscribe({
      next: (locations) => {
        this.locations.set(locations);
        this.locationsLoading.set(false);
      },
      error: () => {
        this.locationsLoading.set(false);
      }
    });
  }

  purge(): void {
    if (this.form.invalid || this.purging()) {
      return;
    }
    const { locationId, timeIntervalMinutes } = this.form.getRawValue();

    const confirmed = confirm(
      `Permanently delete all customer records for "${locationId}" with an arrival date/time ` +
        `${timeIntervalMinutes} or more minutes in the past?\n\nThis cannot be undone.`
    );
    if (!confirmed) {
      return;
    }

    this.purging.set(true);
    this.error.set(null);
    this.deleted.set(null);

    this.dataRetentionService.purgeOldData(locationId, timeIntervalMinutes).subscribe({
      next: (deletedRecords) => {
        this.purging.set(false);
        this.deleted.set(deletedRecords);
        this.snackBar.open(
          deletedRecords.length === 0 ? 'No records matched the retention window.' : `Deleted ${deletedRecords.length} record(s).`,
          'Dismiss',
          { duration: 4000 }
        );
      },
      error: (err: HttpErrorResponse) => {
        this.purging.set(false);
        this.error.set(extractErrorMessage(err, 'Data retention purge failed.'));
      }
    });
  }
}
