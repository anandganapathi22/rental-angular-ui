import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { StallDetail } from '../stall-details/stall-details.models';

@Injectable({ providedIn: 'root' })
export class DataRetentionService {
  private readonly http = inject(HttpClient);

  purgeOldData(locationId: string, timeIntervalMinutes: string): Observable<StallDetail[]> {
    const params = new HttpParams().set('locationId', locationId).set('timeInterval', timeIntervalMinutes);
    return this.http.delete<StallDetail[]>(`${environment.apiUrl}/admin/dataretention`, { params });
  }
}
