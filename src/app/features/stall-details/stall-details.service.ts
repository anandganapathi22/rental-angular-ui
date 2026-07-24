import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { RentalChangeRequest, StallDetail } from './stall-details.models';

@Injectable({ providedIn: 'root' })
export class StallDetailsService {
  private readonly http = inject(HttpClient);

  list(locationId: string): Observable<StallDetail[]> {
    const params = new HttpParams().set('locationId', locationId);
    return this.http.get<StallDetail[]>(`${environment.apiUrl}/StallDetails2`, { params });
  }

  submitChange(locationId: string, change: RentalChangeRequest): Observable<string> {
    const params = new HttpParams().set('locationId', locationId);
    return this.http.post(`${environment.apiUrl}/AdhocChanges`, change, { params, responseType: 'text' });
  }
}
