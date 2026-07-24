import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AiCustomerQueryRequest, AiCustomerQueryResponse } from './ai-query.models';

@Injectable({ providedIn: 'root' })
export class AiQueryService {
  private readonly http = inject(HttpClient);

  ask(request: AiCustomerQueryRequest): Observable<AiCustomerQueryResponse> {
    return this.http.post<AiCustomerQueryResponse>(`${environment.apiUrl}/admin/ai/customer-query`, request);
  }
}
