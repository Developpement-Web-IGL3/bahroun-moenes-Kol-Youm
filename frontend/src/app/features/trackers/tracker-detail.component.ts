import { NgClass, NgFor, NgIf } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, map } from 'rxjs';
import { Entry } from '../../core/models/models';
import { PERIODS, Period } from '../../core/models/stats.models';
import { AdviceService } from '../../core/services/advice.service';
import { EntryService } from '../../core/services/entry.service';
import { NotificationService } from '../../core/services/notification.service';
import { StatsService } from '../../core/services/stats.service';
import { TrackerService } from '../../core/services/tracker.service';
import { addDays, todayIso } from '../../core/utils/date.utils';
import { ChartComponent } from '../../shared/components/chart.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { HeatmapComponent } from '../../shared/components/heatmap.component';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { RelativeDatePipe } from '../../shared/pipes/relative-date.pipe';
import { UnitValuePipe } from '../../shared/pipes/unit-value.pipe';
import { EntryFormComponent } from './entry-form.component';
import { EntryListComponent } from './entry-list.component';

/**
 * Page de détail d'un suivi : graphique par période, statistiques, conseils,
 * calendrier et historique des saisies. L'id vient du paramètre de route /trackers/:id.
 */
@Component({
  selector: 'app-tracker-detail',
  standalone: true,
  imports: [
    NgIf,
    NgFor,
    NgClass,
    RouterLink,
    ChartComponent,
    StatCardComponent,
    HeatmapComponent,
    EntryFormComponent,
    EntryListComponent,
    ConfirmDialogComponent,
    UnitValuePipe,
    RelativeDatePipe,
  ],
  templateUrl: './tracker-detail.component.html',
  styleUrls: ['./tracker-detail.component.scss'],
})
export class TrackerDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly trackerService = inject(TrackerService);
  private readonly entryService = inject(EntryService);
  private readonly stats = inject(StatsService);
  private readonly adviceService = inject(AdviceService);
  private readonly notify = inject(NotificationService);

  readonly today = todayIso();
  readonly periods = PERIODS;
  readonly weekdayLabels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  /** Paramètre de route converti en signal. */
  readonly trackerId = toSignal(this.route.paramMap.pipe(map((p) => Number(p.get('id')))), { initialValue: NaN });

  readonly loaded = computed(() => this.trackerService.loaded() && this.entryService.loaded());
  readonly tracker = computed(() => this.trackerService.getById(this.trackerId()));
  readonly entries = computed(() => {
    this.entryService.entries();
    return this.entryService.forTracker(this.trackerId());
  });
  readonly recentFirst = computed(() => [...this.entries()].reverse());

  readonly period = signal<Period>('30d');
  readonly periodOption = computed(() => PERIODS.find((p) => p.value === this.period())!);

  readonly series = computed(() => this.stats.series(this.entries(), this.periodOption(), this.today));
  readonly summary = computed(() => {
    const t = this.tracker();
    return t ? this.stats.summary(this.entries(), t, this.periodOption().days, this.today) : null;
  });
  readonly streak = computed(() => {
    const t = this.tracker();
    return t ? this.stats.currentStreak(this.entries(), t, this.today) : 0;
  });
  readonly bestStreak = computed(() => {
    const t = this.tracker();
    return t ? this.stats.bestStreak(this.entries(), t) : 0;
  });
  readonly weekdays = computed(() =>
    this.stats.weekdayAverages(this.stats.inRange(this.entries(), addDays(this.today, -55), this.today))
  );
  readonly advices = computed(() => {
    const t = this.tracker();
    return t ? this.adviceService.build(t, this.entries(), this.today) : [];
  });

  /** Formulaire de saisie ouvert (null = fermé). */
  readonly editing = signal<{ entry: Entry | null; date: string } | null>(null);
  readonly toDelete = signal<Entry | null>(null);

  ngOnInit(): void {
    forkJoin([this.trackerService.load(), this.entryService.load()]).subscribe();
  }

  openForm(date = this.today, entry: Entry | null = null): void {
    this.editing.set({ entry, date });
  }

  /** Clic sur un point du graphique (vues jour par jour uniquement). */
  onPointClick(index: number): void {
    const option = this.periodOption();
    if (option.groupBy === 'day') {
      this.openForm(addDays(this.today, -(option.days - 1) + index));
    }
  }

  onSaved(): void {
    this.editing.set(null);
    this.notify.success('Saisie enregistrée.');
  }

  confirmDelete(): void {
    const entry = this.toDelete();
    if (!entry) {
      return;
    }
    this.entryService.remove(entry.id).subscribe({
      next: () => this.notify.success('Saisie supprimée.'),
      complete: () => this.toDelete.set(null),
      error: () => this.toDelete.set(null),
    });
  }
}
