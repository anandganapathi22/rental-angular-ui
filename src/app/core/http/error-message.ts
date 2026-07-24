import { HttpErrorResponse } from '@angular/common/http';

interface ApiErrorResponse {
  errorType?: string;
  errorMessage?: string;
  errorReason?: string;
  errorCode?: string;
}

export function extractErrorMessage(err: HttpErrorResponse, fallback: string): string {
  const body = err.error as ApiErrorResponse | string | null;
  if (body && typeof body === 'object' && body.errorMessage) {
    return body.errorMessage;
  }
  if (typeof body === 'string' && body.trim()) {
    return body;
  }
  return fallback;
}
