import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Location, LocationRequest, SuccessResponse } from './locations.models';

@Injectable({ providedIn: 'root' })
export class LocationsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/admin/locations`;

  list(): Observable<Location[]> {
    return this.http.get<SuccessResponse<Location[]>>(this.baseUrl).pipe(map((res) => res.data));
  }

  get(hertzLocationCode: string): Observable<Location[]> {
    return this.http
      .get<SuccessResponse<Location[]>>(`${this.baseUrl}/${encodeURIComponent(hertzLocationCode)}`)
      .pipe(map((res) => res.data));
  }

  create(location: LocationRequest): Observable<Location[]> {
    return this.http.post<SuccessResponse<Location[]>>(this.baseUrl, location).pipe(map((res) => res.data));
  }

  update(location: LocationRequest): Observable<Location[]> {
    return this.http.put<SuccessResponse<Location[]>>(this.baseUrl, location).pipe(map((res) => res.data));
  }

  remove(location: LocationRequest): Observable<Location[]> {
    return this.http
      .request<SuccessResponse<Location[]>>('DELETE', this.baseUrl, { body: location })
      .pipe(map((res) => res.data));
  }
}
