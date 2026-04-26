import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { AdminSession, AdminUser } from '../models/admin-session.model';

const SESSION_STORAGE_KEY = 'travlr-admin-session';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly session = signal<AdminSession | null>(this.restoreSession());

  login(email: string, password: string) {
    return this.http
      .post<AdminSession>('/api/login', { email, password })
      .pipe(tap((session) => this.saveSession(session)));
  }

  logout(shouldNavigate = true) {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    this.session.set(null);

    if (shouldNavigate) {
      this.router.navigate(['/login']);
    }
  }

  isLoggedIn() {
    return this.session() !== null;
  }

  token() {
    return this.session()?.token ?? '';
  }

  currentUser(): AdminUser | null {
    return this.session()?.user ?? null;
  }

  private saveSession(session: AdminSession) {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    this.session.set(session);
  }

  private restoreSession(): AdminSession | null {
    const rawSession = sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (!rawSession) {
      return null;
    }

    try {
      return JSON.parse(rawSession) as AdminSession;
    } catch {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  }
}
