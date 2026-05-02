import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { AuthRequest, AuthResponse } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/v1/auth';

  readonly token = signal<string | null>(localStorage.getItem('access_token'));

  login(body: AuthRequest) {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, body);
  }

  saveSession(response: AuthResponse) {
    localStorage.setItem('token_type', response.tokenType || 'Bearer');
    localStorage.setItem('access_token', response.accessToken);
    this.token.set(response.accessToken);
  }

  logout() {
    localStorage.removeItem('token_type');
    localStorage.removeItem('access_token');
    this.token.set(null);
  }

  isAuthenticated() {
    return !!this.token();
  }
}
