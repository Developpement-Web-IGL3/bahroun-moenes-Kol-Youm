import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, finalize, of, tap } from 'rxjs';
import { API_URL } from '../api.config';
import { Entry, EntryPayload, Tracker } from '../models/models';
import { addDays, todayIso } from '../utils/date.utils';

/** Nombre de jours d'historique chargés au démarrage (suffisant pour la vue « 1 an »). */
export const HISTORY_DAYS = 365;

/**
 * Accès à l'API des saisies + état partagé (signals).
 * Toutes les saisies de l'année sont gardées en mémoire : les graphiques,
 * statistiques et conseils sont ensuite calculés côté client sans nouvel appel.
 */
@Injectable({ providedIn: 'root' })
export class EntryService {
  private readonly http = inject(HttpClient);

  private readonly _entries = signal<Entry[]>([]);
  private readonly _loading = signal(false);
  private readonly _loaded = signal(false);

  readonly entries = this._entries.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly loaded = this._loaded.asReadonly();

  load(force = false): Observable<Entry[]> {
    if (this._loaded() && !force) {
      return of(this._entries());
    }
    const to = todayIso();
    const params = new HttpParams().set('from', addDays(to, -HISTORY_DAYS)).set('to', to);
    this._loading.set(true);
    return this.http.get<Entry[]>(`${API_URL}/entries`, { params }).pipe(
      tap((list) => {
        this._entries.set(list);
        this._loaded.set(true);
      }),
      finalize(() => this._loading.set(false))
    );
  }

  /** Saisies d'un suivi, triées par date (réactif si appelé dans un computed). */
  forTracker(trackerId: number): Entry[] {
    return this._entries().filter((e) => e.trackerId === trackerId);
  }

  /** Saisie d'un suivi pour une date précise. */
  find(trackerId: number, date: string): Entry | undefined {
    return this._entries().find((e) => e.trackerId === trackerId && e.date === date);
  }

  create(trackerId: number, payload: EntryPayload): Observable<Entry> {
    return this.http
      .post<Entry>(`${API_URL}/trackers/${trackerId}/entries`, payload)
      .pipe(tap((created) => this._entries.update((list) => sortByDate([...list, created]))));
  }

  update(id: number, payload: EntryPayload): Observable<Entry> {
    return this.http
      .put<Entry>(`${API_URL}/entries/${id}`, payload)
      .pipe(tap((updated) => this._entries.update((list) => sortByDate(list.map((e) => (e.id === id ? updated : e))))));
  }

  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${API_URL}/entries/${id}`)
      .pipe(tap(() => this._entries.update((list) => list.filter((e) => e.id !== id))));
  }

  /**
   * Ajout rapide depuis le tableau de bord : ajoute `amount` à la valeur du jour
   * (crée la saisie du jour si elle n'existe pas encore).
   */
  quickAdd(tracker: Tracker, amount: number): Observable<Entry> {
    const today = todayIso();
    const existing = this.find(tracker.id, today);
    if (existing) {
      const value = Math.max(0, round(existing.value + amount));
      return this.update(existing.id, { date: today, value, note: existing.note });
    }
    return this.create(tracker.id, { date: today, value: Math.max(0, round(amount)) });
  }

  /** Nettoie l'état local après la suppression d'un suivi (l'API supprime déjà ses saisies). */
  removeForTracker(trackerId: number): void {
    this._entries.update((list) => list.filter((e) => e.trackerId !== trackerId));
  }

  reset(): void {
    this._entries.set([]);
    this._loaded.set(false);
  }
}

function sortByDate(list: Entry[]): Entry[] {
  return [...list].sort((a, b) => a.date.localeCompare(b.date));
}

/** Évite les erreurs d'arrondi des flottants (0.1 + 0.2). */
function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}
