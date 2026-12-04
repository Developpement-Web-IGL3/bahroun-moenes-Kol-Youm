import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Tracker } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { EntryService } from '../../core/services/entry.service';
import { NotificationService } from '../../core/services/notification.service';
import { StatsService } from '../../core/services/stats.service';
import { TrackerService } from '../../core/services/tracker.service';
import { addDays, dateRange, todayIso } from '../../core/utils/date.utils';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { TrackerCardComponent } from './tracker-card.component';

interface CardData {
  tracker: Tracker;
  todayValue: number;
  hasEntryToday: boolean;
  streak: number;
  lastDays: (boolean | null)[];
  metToday: boolean;
}

const dateTitle = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, TrackerCardComponent, EmptyStateComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  private readonly trackerService = inject(TrackerService);
  private readonly entryService = inject(EntryService);
  private readonly stats = inject(StatsService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);
  readonly auth = inject(AuthService);

  readonly today = todayIso();
  readonly dateLabel = dateTitle.format(new Date());
  readonly loading = computed(() => this.trackerService.loading() || this.entryService.loading());
  /** Id du suivi en cours de mise à jour (désactive ses boutons). */
  readonly busyId = signal<number | null>(null);

  /** Données de chaque carte, recalculées automatiquement quand les signals changent. */
  readonly cards = computed<CardData[]>(() => {
    const lastWeek = dateRange(addDays(this.today, -6), this.today);
    this.entryService.entries(); // dépendance explicite : recalcul à chaque nouvelle saisie
    return this.trackerService.trackers().map((tracker) => {
      const entries = this.entryService.forTracker(tracker.id);
      const byDate = new Map(entries.map((e) => [e.date, e.value]));
      const todayEntry = byDate.get(this.today);
      return {
        tracker,
        todayValue: todayEntry ?? 0,
        hasEntryToday: todayEntry !== undefined,
        streak: this.stats.currentStreak(entries, tracker, this.today),
        lastDays: lastWeek.map((d) => (byDate.has(d) ? this.stats.isGoalMet(byDate.get(d)!, tracker) : null)),
        metToday: todayEntry !== undefined && this.stats.isGoalMet(todayEntry, tracker),
      };
    });
  });

  readonly metTodayCount = computed(() => this.cards().filter((c) => c.metToday).length);
  readonly bestStreak = computed(() => Math.max(0, ...this.cards().map((c) => c.streak)));

  ngOnInit(): void {
    forkJoin([this.trackerService.load(), this.entryService.load()]).subscribe();
  }

  onAdd(tracker: Tracker, amount: number): void {
    this.busyId.set(tracker.id);
    this.entryService.quickAdd(tracker, amount).subscribe({
      next: (entry) => {
        this.busyId.set(null);
        if (amount > 0 && this.stats.isGoalMet(entry.value, tracker) && tracker.goalType === 'AT_LEAST'
            && !this.stats.isGoalMet(entry.value - amount, tracker)) {
          this.notify.success(`🎉 Objectif « ${tracker.name} » atteint pour aujourd'hui !`);
        }
      },
      error: () => {
        this.busyId.set(null);
        this.notify.error('La saisie n\'a pas pu être enregistrée.');
      },
    });
  }

  open(id: number): void {
    this.router.navigate(['/trackers', id]);
  }

  trackById(_: number, card: CardData): number {
    return card.tracker.id;
  }
}
