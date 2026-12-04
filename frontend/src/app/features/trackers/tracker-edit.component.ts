import { NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiError, TrackerPayload } from '../../core/models/models';
import { EntryService } from '../../core/services/entry.service';
import { NotificationService } from '../../core/services/notification.service';
import { TrackerService } from '../../core/services/tracker.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { TrackerFormComponent } from './tracker-form.component';

/** Modification et suppression d'un suivi (/trackers/:id/edit). */
@Component({
  selector: 'app-tracker-edit',
  standalone: true,
  imports: [NgIf, RouterLink, TrackerFormComponent, ConfirmDialogComponent],
  template: `
    <section class="page narrow">
      <a [routerLink]="['/trackers', id]" class="back-link">← Retour au suivi</a>

      <ng-container *ngIf="initial() as initial; else loadingTpl">
        <header class="page-header">
          <h1>Modifier « {{ initial.name }} »</h1>
          <button type="button" class="btn btn-danger" (click)="confirmOpen.set(true)">Supprimer</button>
        </header>

        <div class="card" style="padding: 1.5rem">
          <app-tracker-form
            [initial]="initial"
            submitLabel="Enregistrer les modifications"
            [submitting]="submitting()"
            [serverErrors]="serverErrors()"
            (save)="save($event)"
            (cancel)="router.navigate(['/trackers', id])"
          ></app-tracker-form>
        </div>
      </ng-container>

      <ng-template #loadingTpl><p class="muted">Chargement…</p></ng-template>

      <app-confirm-dialog
        [open]="confirmOpen()"
        title="Supprimer ce suivi ?"
        message="Le suivi et toutes ses saisies seront définitivement supprimés."
        confirmLabel="Supprimer définitivement"
        (confirmed)="remove()"
        (cancelled)="confirmOpen.set(false)"
      ></app-confirm-dialog>
    </section>
  `,
})
export class TrackerEditComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly trackerService = inject(TrackerService);
  private readonly entryService = inject(EntryService);
  private readonly notify = inject(NotificationService);
  readonly router = inject(Router);

  /** Lecture ponctuelle du paramètre de route (snapshot). */
  readonly id = Number(this.route.snapshot.paramMap.get('id'));

  readonly submitting = signal(false);
  readonly serverErrors = signal<Record<string, string> | null>(null);
  readonly confirmOpen = signal(false);

  /** Valeurs initiales du formulaire, calculées depuis l'état partagé. */
  readonly initial = computed<TrackerPayload | null>(() => {
    const t = this.trackerService.getById(this.id);
    if (!t) {
      return null;
    }
    const { id, createdAt, ...payload } = t;
    return payload;
  });

  ngOnInit(): void {
    this.trackerService.load().subscribe(() => {
      if (!this.trackerService.getById(this.id)) {
        this.notify.error('Suivi introuvable.');
        this.router.navigate(['/dashboard']);
      }
    });
  }

  save(payload: TrackerPayload): void {
    this.submitting.set(true);
    this.trackerService.update(this.id, payload).subscribe({
      next: () => {
        this.notify.success('Suivi modifié.');
        this.router.navigate(['/trackers', this.id]);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.serverErrors.set((err.error as ApiError)?.fieldErrors ?? null);
      },
    });
  }

  remove(): void {
    this.trackerService.remove(this.id).subscribe({
      next: () => {
        this.entryService.removeForTracker(this.id);
        this.notify.success('Suivi supprimé.');
        this.router.navigate(['/dashboard']);
      },
      error: () => this.confirmOpen.set(false),
    });
  }
}
