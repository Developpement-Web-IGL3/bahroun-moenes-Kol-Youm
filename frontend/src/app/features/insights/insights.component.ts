import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Tracker } from '../../core/models/models';
import { EntryService } from '../../core/services/entry.service';
import { StatsService } from '../../core/services/stats.service';
import { TrackerService } from '../../core/services/tracker.service';
import { addDays, todayIso } from '../../core/utils/date.utils';
import { ChartComponent } from '../../shared/components/chart.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { GoalStatusDirective } from '../../shared/directives/goal-status.directive';
import { UnitValuePipe } from '../../shared/pipes/unit-value.pipe';

/**
 * Page « Analyses » : vue d'ensemble de tous les suivis
 * et recherche de liens (corrélations) entre deux suivis.
 */
@Component({
  selector: 'app-insights',
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, RouterLink, ChartComponent, EmptyStateComponent, UnitValuePipe, GoalStatusDirective],
  templateUrl: './insights.component.html',
  styleUrls: ['./insights.component.scss'],
})
export class InsightsComponent implements OnInit {
  private readonly trackerService = inject(TrackerService);
  private readonly entryService = inject(EntryService);
  private readonly stats = inject(StatsService);
  private readonly unitPipe = new UnitValuePipe();

  readonly today = todayIso();
  readonly trackers = this.trackerService.trackers;

  readonly xControl = new FormControl<number | null>(null);
  readonly yControl = new FormControl<number | null>(null);
  readonly daysControl = new FormControl<number>(60, { nonNullable: true });

  private readonly xId = toSignal(this.xControl.valueChanges, { initialValue: null });
  private readonly yId = toSignal(this.yControl.valueChanges, { initialValue: null });
  readonly days = toSignal(this.daysControl.valueChanges, { initialValue: 60 });

  /** Vue d'ensemble : chaque suivi sur les 7 derniers jours. */
  readonly overview = computed(() => {
    this.entryService.entries();
    return this.trackers().map((tracker) => {
      const entries = this.entryService.forTracker(tracker.id);
      return {
        tracker,
        week: this.stats.summary(entries, tracker, 7, this.today),
        streak: this.stats.currentStreak(entries, tracker, this.today),
      };
    });
  });

  readonly xTracker = computed(() => this.find(this.xId()));
  readonly yTracker = computed(() => this.find(this.yId()));

  readonly correlation = computed(() => {
    const x = this.xTracker();
    const y = this.yTracker();
    if (!x || !y || x.id === y.id) {
      return null;
    }
    this.entryService.entries();
    const from = addDays(this.today, -(this.days() - 1));
    const a = this.stats.inRange(this.entryService.forTracker(x.id), from, this.today);
    const b = this.stats.inRange(this.entryService.forTracker(y.id), from, this.today);
    return this.stats.correlation(a, b);
  });

  /**
   * Comparaison des deux courbes sur le même repère.
   * - 'raw'     : valeurs réelles, un axe vertical par suivi (unités différentes) ;
   * - 'percent' : pourcentage de l'objectif de chaque suivi, sur un seul axe (100 % = objectif).
   */
  readonly compareMode = signal<'raw' | 'percent'>('raw');

  readonly comparison = computed(() => {
    const x = this.xTracker();
    const y = this.yTracker();
    if (!x || !y || x.id === y.id) {
      return null;
    }
    this.entryService.entries();
    const days = this.days();
    // Au-delà de 2 mois, on regroupe par semaine puis par mois pour garder un graphique lisible
    const groupBy: 'day' | 'week' | 'month' = days <= 60 ? 'day' : days <= 180 ? 'week' : 'month';
    const sx = this.stats.series(this.entryService.forTracker(x.id), { days, groupBy }, this.today);
    const sy = this.stats.series(this.entryService.forTracker(y.id), { days, groupBy }, this.today);
    const percent = this.compareMode() === 'percent';

    return {
      groupBy,
      labels: sx.labels,
      xValues: percent ? this.stats.toPercentOfGoal(sx.values, x.dailyGoal) : sx.values,
      yValues: percent ? this.stats.toPercentOfGoal(sy.values, y.dailyGoal) : sy.values,
      // Si les deux suivis ont la même couleur, la seconde courbe prend une couleur contrastée
      yColor: x.color.toLowerCase() === y.color.toLowerCase() ? '#f59e0b' : y.color,
    };
  });

  /** Phrase d'interprétation en langage courant. */
  readonly interpretation = computed(() => {
    const c = this.correlation();
    const x = this.xTracker();
    const y = this.yTracker();
    if (!c || !x || !y) {
      return null;
    }
    const strength = Math.abs(c.r) < 0.2 ? 'none' : Math.abs(c.r) < 0.5 ? 'moderate' : 'strong';
    if (strength === 'none') {
      return {
        title: 'Pas de lien notable',
        text: `Sur cette période, « ${x.name} » et « ${y.name} » semblent évoluer indépendamment.`,
      };
    }

    // Comparaison concrète : moyenne de Y les jours où X est au-dessus / en dessous de sa médiane
    const xs = c.points.map((p) => p.x).sort((m, n) => m - n);
    const median = xs[Math.floor(xs.length / 2)];
    const high = c.points.filter((p) => p.x >= median).map((p) => p.y);
    const low = c.points.filter((p) => p.x < median).map((p) => p.y);
    const diff = (this.stats.mean(high) ?? 0) - (this.stats.mean(low) ?? 0);

    const direction = c.r > 0 ? 'augmenter aussi' : 'diminuer';
    let text = `Quand « ${x.name} » augmente, « ${y.name} » a tendance à ${direction}.`;
    if (low.length && high.length && Math.abs(diff) > 0) {
      text += ` Les jours où ${x.name.toLowerCase()} ≥ ${this.unitPipe.transform(median, x.unit)}, ` +
        `${y.name.toLowerCase()} est en moyenne ${diff > 0 ? 'supérieur' : 'inférieur'} de ` +
        `${this.unitPipe.transform(Math.abs(Math.round(diff * 100) / 100), y.unit)}.`;
    }
    return { title: strength === 'strong' ? 'Lien fort' : 'Lien modéré', text };
  });

  ngOnInit(): void {
    forkJoin([this.trackerService.load(), this.entryService.load()]).subscribe(([trackers]) => {
      // Présélection des deux premiers suivis pour un affichage immédiat
      if (trackers.length >= 2 && this.xControl.value === null) {
        this.xControl.setValue(trackers[0].id);
        this.yControl.setValue(trackers[1].id);
      }
    });
  }

  private find(id: number | null): Tracker | undefined {
    return id === null ? undefined : this.trackers().find((t) => t.id === Number(id));
  }
}
