import { HttpClient } from '@angular/common/http';
import { Injectable, computed, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from './auth.models';

const STORAGE_KEY = 'rental-ui.auth';

interface StoredSession {
  accessToken: string;
  tokenType: string;
  username: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly session = signal<StoredSession | null>(this.readSession());

  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly currentUsername = computed(() => this.session()?.username ?? null);
  readonly currentRole = computed(() => this.session()?.role ?? null);

  constructor(private readonly http: HttpClient) {}

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, credentials).pipe(
      tap((response) => this.storeSession(response))
    );
  }

  logout(): void {
    this.session.set(null);
    sessionStorage.removeItem(STORAGE_KEY);
  }

  getAuthorizationHeader(): string | null {
    const current = this.session();
    return current ? `${current.tokenType} ${current.accessToken}` : null;
  }

  private storeSession(response: LoginResponse): void {
    const session: StoredSession = {
      accessToken: response.accessToken,
      tokenType: response.tokenType,
      username: response.username,
      role: response.role
    };
    this.session.set(session);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  private readSession(): StoredSession | null {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as StoredSession;
    } catch {
      return null;
    }
  }
}
