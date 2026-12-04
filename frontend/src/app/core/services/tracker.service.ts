import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, finalize, of, tap } from 'rxjs';
import { API_URL } from '../api.config';
import { Tracker, TrackerPayload } from '../models/models';

/**
 * Accès à l'API des suivis + état partagé (signals).
 * Les composants lisent `trackers()` ; le service met l'état à jour après chaque appel HTTP,
 * ce qui évite de recharger la liste après chaque création / modification / suppression.
 */
@Injectable({ providedIn: 'root' })
export class TrackerService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/trackers`;

  private readonly _trackers = signal<Tracker[]>([]);
  private readonly _loading = signal(false);
  private readonly _loaded = signal(false);

  /** Lecture seule pour les composants. */
  readonly trackers = this._trackers.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly loaded = this._loaded.asReadonly();
  readonly count = computed(() => this._trackers().length);

  /** Charge les suivis (une seule fois, sauf si force = true). */
  load(force = false): Observable<Tracker[]> {
    if (this._loaded() && !force) {
      return of(this._trackers());
    }
    this._loading.set(true);
    return this.http.get<Tracker[]>(this.url).pipe(
      tap((list) => {
        this._trackers.set(list);
        this._loaded.set(true);
      }),
      finalize(() => this._loading.set(false))
    );
  }

  /** Lecture depuis l'état local (réactif si appelé dans un computed). */
  getById(id: number): Tracker | undefined {
    return this._trackers().find((t) => t.id === id);
  }

  fetchById(id: number): Observable<Tracker> {
    return this.http.get<Tracker>(`${this.url}/${id}`);
  }

  create(payload: TrackerPayload): Observable<Tracker> {
    return this.http
      .post<Tracker>(this.url, payload)
      .pipe(tap((created) => this._trackers.update((list) => [...list, created])));
  }

  update(id: number, payload: TrackerPayload): Observable<Tracker> {
    return this.http
      .put<Tracker>(`${this.url}/${id}`, payload)
      .pipe(tap((updated) => this._trackers.update((list) => list.map((t) => (t.id === id ? updated : t)))));
  }

  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.url}/${id}`)
      .pipe(tap(() => this._trackers.update((list) => list.filter((t) => t.id !== id))));
  }

  /** Vide l'état (à la déconnexion). */
  reset(): void {
    this._trackers.set([]);
    this._loaded.set(false);
  }
}
