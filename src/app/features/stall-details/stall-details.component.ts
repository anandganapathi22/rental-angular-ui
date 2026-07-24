import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { extractErrorMessage } from '../../core/http/error-message';
import { Location } from '../locations/locations.models';
import { LocationsService } from '../locations/locations.service';
import { RentalChangeRequest, StallDetail } from './stall-details.models';
import { StallDetailsService } from './stall-details.service';
import { StallFormDialogComponent, StallFormDialogData } from './stall-form-dialog/stall-form-dialog.component';

@Component({
  selector: 'app-stall-details',
  imports: [
    FormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './stall-details.component.html',
  styleUrl: './stall-details.component.scss'
})
export class StallDetailsComponent {
  private readonly stallDetailsService = inject(StallDetailsService);
  private readonly locationsService = inject(LocationsService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['customerName', 'stall', 'ra', 'oneClub', 'arrivalDate', 'arrivalTime', 'actions'];

  readonly locations = signal<Location[]>([]);
  readonly locationsLoading = signal(true);
  readonly selectedLocationId = signal<string | null>(null);

  readonly stalls = signal<StallDetail[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly filterText = signal('');
  readonly pendingKey = signal<string | null>(null);

  readonly filteredStalls = computed(() => {
    const filter = this.filterText().trim().toLowerCase();
    if (!filter) {
      return this.stalls();
    }
    return this.stalls().filter(
      (stall) =>
        stall.customerName.toLowerCase().includes(filter) || stall.stall.toLowerCase().includes(filter)
    );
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

  onLocationChange(locationId: string): void {
    this.selectedLocationId.set(locationId);
    this.refresh();
  }

  refresh(): void {
    const locationId = this.selectedLocationId();
    if (!locationId) {
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.stallDetailsService.list(locationId).subscribe({
      next: (stalls) => {
        this.stalls.set(stalls);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.stalls.set([]);
        this.error.set(extractErrorMessage(err, 'Failed to load stall details.'));
      }
    });
  }

  openCreateDialog(): void {
    this.openDialog({ mode: 'create', stall: null });
  }

  openEditDialog(stall: StallDetail): void {
    this.openDialog({ mode: 'edit', stall });
  }

  private openDialog(data: StallFormDialogData): void {
    const ref = this.dialog.open(StallFormDialogComponent, { data });
    ref.afterClosed().subscribe((result) => {
      if (!result) {
        return;
      }
      this.submitChange(result, data.mode === 'create' ? 'Stall assignment added.' : 'Stall assignment updated.');
    });
  }

  deleteStall(stall: StallDetail): void {
    if (!confirm(`Delete stall assignment for "${stall.customerName}"? This cannot be undone.`)) {
      return;
    }
    const change: RentalChangeRequest = {
      action: 'delete',
      customerName: stall.customerName,
      oneClub: stall.oneClub,
      stall: stall.stall,
      ra: stall.ra,
      arrivalDate: stall.arrivalDate,
      arrivalTime: stall.arrivalTime
    };
    this.submitChange(change, 'Stall assignment deleted.');
  }

  private submitChange(change: RentalChangeRequest, successMessage: string): void {
    const locationId = this.selectedLocationId();
    if (!locationId) {
      return;
    }
    const key = `${change.customerName}#${change.oneClub}`;
    this.pendingKey.set(key);
    this.stallDetailsService.submitChange(locationId, change).subscribe({
      next: () => {
        this.pendingKey.set(null);
        this.snackBar.open(successMessage, 'Dismiss', { duration: 3000 });
        this.refresh();
      },
      error: (err: HttpErrorResponse) => {
        this.pendingKey.set(null);
        this.snackBar.open(extractErrorMessage(err, 'Save failed.'), 'Dismiss', { duration: 5000 });
      }
    });
  }

  rowKey(stall: StallDetail): string {
    return `${stall.customerName}#${stall.oneClub}`;
  }
}
