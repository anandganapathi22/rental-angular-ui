import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';

import { extractErrorMessage } from '../../core/http/error-message';
import { Location } from '../locations/locations.models';
import { LocationsService } from '../locations/locations.service';
import { AiCustomerQueryResponse, ModelProvider } from './ai-query.models';
import { AiQueryService } from './ai-query.service';

@Component({
  selector: 'app-ai-query',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatButtonModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './ai-query.component.html',
  styleUrl: './ai-query.component.scss'
})
export class AiQueryComponent {
  private readonly fb = inject(FormBuilder);
  private readonly aiQueryService = inject(AiQueryService);
  private readonly locationsService = inject(LocationsService);

  readonly locations = signal<Location[]>([]);
  readonly locationsLoading = signal(true);

  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);
  readonly history = signal<AiCustomerQueryResponse[]>([]);

  readonly form = this.fb.nonNullable.group({
    locationId: ['', Validators.required],
    modelProvider: ['ollama' as ModelProvider, Validators.required],
    question: ['', Validators.required]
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

  ask(): void {
    if (this.form.invalid || this.submitting()) {
      return;
    }
    this.submitting.set(true);
    this.error.set(null);

    this.aiQueryService.ask(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.submitting.set(false);
        this.history.update((existing) => [response, ...existing]);
        this.form.patchValue({ question: '' });
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.error.set(
          extractErrorMessage(
            err,
            err.status === 503 ? 'The AI provider is unavailable. Try Ollama or check the configuration.' : 'Query failed.'
          )
        );
      }
    });
  }
}
