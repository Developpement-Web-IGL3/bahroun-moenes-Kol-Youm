import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../api.config';
import { AuthResponse, LoginPayload, RegisterPayload, User } from '../models/models';
import { EntryService } from './entry.service';
import { TrackerService } from './tracker.service';

const TOKEN_KEY = 'kolyoum.token';
const USER_KEY = 'kolyoum.user';

/**
 * Authentification : connexion, inscription, déconnexion.
 * Le jeton JWT et l'utilisateur sont gardés dans le localStorage pour rester connecté
 * après un rechargement de la page.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly trackerService = inject(TrackerService);
  private readonly entryService = inject(EntryService);

  private readonly _token = signal<string | null>(readStorage(TOKEN_KEY));
  private readonly _user = signal<User | null>(parseUser(readStorage(USER_KEY)));

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => {
    const token = this._token();
    return token !== null && !isExpired(token);
  });

  get token(): string | null {
    return this._token();
  }

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, payload).pipe(tap((res) => this.store(res)));
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register`, payload).pipe(tap((res) => this.store(res)));
  }

  logout(redirect = true): void {
    removeStorage(TOKEN_KEY);
    removeStorage(USER_KEY);
    this._token.set(null);
    this._user.set(null);
    // On vide les données de l'utilisateur précédent
    this.trackerService.reset();
    this.entryService.reset();
    if (redirect) {
      this.router.navigate(['/login']);
    }
  }

  private store(res: AuthResponse): void {
    writeStorage(TOKEN_KEY, res.token);
    writeStorage(USER_KEY, JSON.stringify(res.user));
    this.trackerService.reset();
    this.entryService.reset();
    this._token.set(res.token);
    this._user.set(res.user);
  }
}

/** Lit la date d'expiration ("exp") contenue dans le jeton JWT. */
export function isExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

function parseUser(raw: string | null): User | null {
  try {
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
}

function removeStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
