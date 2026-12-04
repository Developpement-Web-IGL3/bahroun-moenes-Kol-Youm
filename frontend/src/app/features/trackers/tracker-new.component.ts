import { AsyncPipe, NgFor, NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiError, TrackerPayload, TrackerTemplate } from '../../core/models/models';
import { NotificationService } from '../../core/services/notification.service';
import { TemplateService } from '../../core/services/template.service';
import { TrackerService } from '../../core/services/tracker.service';
import { UnitValuePipe } from '../../shared/pipes/unit-value.pipe';
import { TrackerFormComponent } from './tracker-form.component';

/** Création d'un suivi : 1) choix d'un modèle recommandé ou personnalisé, 2) formulaire. */
@Component({
  selector: 'app-tracker-new',
  standalone: true,
  imports: [NgIf, NgFor, AsyncPipe, TrackerFormComponent, UnitValuePipe],
  templateUrl: './tracker-new.component.html',
  styleUrls: ['./tracker-new.component.scss'],
})
export class TrackerNewComponent implements OnInit {
  private readonly trackerService = inject(TrackerService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly templates$ = inject(TemplateService).templates$;

  readonly welcome = this.route.snapshot.queryParamMap.has('welcome');
  readonly selected = signal<Partial<TrackerPayload> | null>(null);
  readonly submitting = signal(false);
  readonly serverErrors = signal<Record<string, string> | null>(null);

  /** Catégories déjà suivies, pour les signaler dans la liste des modèles. */
  readonly usedCategories = computed(() => new Set(this.trackerService.trackers().map((t) => t.category)));

  ngOnInit(): void {
    this.trackerService.load().subscribe();
  }

  chooseTemplate(t: TrackerTemplate): void {
    this.selected.set({
      name: t.name,
      unit: t.unit,
      icon: t.icon,
      color: t.color,
      category: t.category,
      dailyGoal: t.suggestedGoal,
      goalType: t.goalType,
      step: t.step,
    });
  }

  chooseCustom(): void {
    this.selected.set({ name: '', unit: '', icon: '📊', color: '#0d9488', category: 'CUSTOM', dailyGoal: 1, goalType: 'AT_LEAST', step: 1 });
  }

  back(): void {
    if (this.selected()) {
      this.selected.set(null);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  create(payload: TrackerPayload): void {
    this.submitting.set(true);
    this.serverErrors.set(null);
    this.trackerService.create(payload).subscribe({
      next: (tracker) => {
        this.notify.success(`Suivi « ${tracker.name} » créé !`);
        this.router.navigate(['/trackers', tracker.id]);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.serverErrors.set((err.error as ApiError)?.fieldErrors ?? null);
        if (err.status === 400) {
          this.notify.error('Certains champs sont invalides.');
        }
      },
    });
  }
}
