import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { extractErrorMessage } from '../../core/http/error-message';
import {
  LocationFormDialogComponent,
  LocationFormDialogData
} from './location-form-dialog/location-form-dialog.component';
import { Location } from './locations.models';
import { LocationsService } from './locations.service';

@Component({
  selector: 'app-locations',
  imports: [
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './locations.component.html',
  styleUrl: './locations.component.scss'
})
export class LocationsComponent {
  private readonly locationsService = inject(LocationsService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['hertzLocationCode', 'displayName', 'timeZone', 'actions'];
  readonly locations = signal<Location[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly filterText = signal('');
  readonly pendingCode = signal<string | null>(null);

  readonly filteredLocations = computed(() => {
    const filter = this.filterText().trim().toLowerCase();
    if (!filter) {
      return this.locations();
    }
    return this.locations().filter(
      (loc) =>
        loc.hertzLocationCode.toLowerCase().includes(filter) || loc.displayName.toLowerCase().includes(filter)
    );
  });

  constructor() {
    this.refresh();
  }

  refresh(): void {
    this.loading.set(true);
    this.error.set(null);
    this.locationsService.list().subscribe({
      next: (locations) => {
        this.locations.set(locations);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.locations.set([]);
        this.error.set(
          err.status === 404 ? 'No locations configured yet.' : extractErrorMessage(err, 'Failed to load locations.')
        );
      }
    });
  }

  openCreateDialog(): void {
    this.openDialog({ mode: 'create', location: null });
  }

  openEditDialog(location: Location): void {
    this.openDialog({ mode: 'edit', location });
  }

  private openDialog(data: LocationFormDialogData): void {
    const ref = this.dialog.open(LocationFormDialogComponent, { data });
    ref.afterClosed().subscribe((result) => {
      if (!result) {
        return;
      }
      const request$ = data.mode === 'create' ? this.locationsService.create(result) : this.locationsService.update(result);
      this.pendingCode.set(result.hertzLocationCode);
      request$.subscribe({
        next: () => {
          this.pendingCode.set(null);
          this.snackBar.open(
            data.mode === 'create' ? 'Location added.' : 'Location updated.',
            'Dismiss',
            { duration: 3000 }
          );
          this.refresh();
        },
        error: (err: HttpErrorResponse) => {
          this.pendingCode.set(null);
          this.snackBar.open(extractErrorMessage(err, 'Save failed.'), 'Dismiss', { duration: 5000 });
        }
      });
    });
  }

  deleteLocation(location: Location): void {
    if (!confirm(`Delete location "${location.hertzLocationCode}"? This cannot be undone.`)) {
      return;
    }
    this.pendingCode.set(location.hertzLocationCode);
    this.locationsService.remove(location).subscribe({
      next: () => {
        this.pendingCode.set(null);
        this.snackBar.open('Location deleted.', 'Dismiss', { duration: 3000 });
        this.refresh();
      },
      error: (err: HttpErrorResponse) => {
        this.pendingCode.set(null);
        this.snackBar.open(extractErrorMessage(err, 'Delete failed.'), 'Dismiss', { duration: 5000 });
      }
    });
  }
}
