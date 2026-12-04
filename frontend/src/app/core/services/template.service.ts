import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { API_URL } from '../api.config';
import { TrackerTemplate } from '../models/models';

/** Modèles de suivis recommandés (chargés une seule fois puis mis en cache). */
@Injectable({ providedIn: 'root' })
export class TemplateService {
  private readonly http = inject(HttpClient);

  readonly templates$: Observable<TrackerTemplate[]> = this.http
    .get<TrackerTemplate[]>(`${API_URL}/templates`)
    .pipe(shareReplay(1));
}
