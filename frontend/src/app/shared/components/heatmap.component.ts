import { NgFor } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Entry, Tracker } from '../../core/models/models';
import { addDays, parseIsoDate, startOfWeek, todayIso } from '../../core/utils/date.utils';
import { UnitValuePipe } from '../pipes/unit-value.pipe';

interface Cell {
  date: string;
  value: number | null;
  level: number; // 0 = pas de saisie, 1..4 = intensité
  future: boolean;
}

const fmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });

/**
 * Calendrier « heatmap » façon GitHub : une case par jour, colorée selon l'atteinte de l'objectif.
 * Cliquer sur une case émet la date (@Output daySelected) pour modifier ce jour-là.
 */
@Component({
  selector: 'app-heatmap',
  standalone: true,
  imports: [NgFor],
  template: `
    <div class="heatmap" [style.--hm-color]="tracker.color">
      <div class="days">
        <span>L</span><span></span><span>M</span><span></span><span>V</span><span></span><span>D</span>
      </div>
      <div class="grid">
        <div class="week" *ngFor="let week of weeks">
          <button
            type="button"
            *ngFor="let cell of week"
            class="cell"
            [class.future]="cell.future"
            [attr.data-level]="cell.level"
            [disabled]="cell.future"
            [title]="tooltip(cell)"
            (click)="daySelected.emit(cell.date)"
          ></button>
        </div>
      </div>
    </div>
    <div class="legend">
      Moins
      <span class="cell" data-level="0"></span><span class="cell" data-level="1"></span>
      <span class="cell" data-level="2"></span><span class="cell" data-level="3"></span>
      <span class="cell" data-level="4"></span>
      Objectif atteint
    </div>
  `,
  styles: [
    `
      .heatmap { display: flex; gap: .4rem; overflow-x: auto; padding-bottom: .25rem; }
      .days { display: grid; grid-template-rows: repeat(7, 14px); gap: 3px; font-size: .65rem; color: var(--text-muted); }
      .grid { display: flex; gap: 3px; }
      .week { display: grid; grid-template-rows: repeat(7, 14px); gap: 3px; }
      .cell { width: 14px; height: 14px; border-radius: 3px; border: none; padding: 0; cursor: pointer;
              background: var(--surface-2); display: inline-block; }
      .cell.future { visibility: hidden; }
      .cell[data-level='1'] { background: color-mix(in srgb, var(--hm-color, var(--primary)) 25%, var(--surface-2)); }
      .cell[data-level='2'] { background: color-mix(in srgb, var(--hm-color, var(--primary)) 50%, var(--surface-2)); }
      .cell[data-level='3'] { background: color-mix(in srgb, var(--hm-color, var(--primary)) 75%, var(--surface-2)); }
      .cell[data-level='4'] { background: var(--hm-color, var(--primary)); }
      .cell:not(.future):hover { outline: 2px solid var(--text); }
      .legend { display: flex; align-items: center; gap: 3px; margin-top: .5rem; font-size: .72rem; color: var(--text-muted); }
      .legend .cell { cursor: default; }
    `,
  ],
})
export class HeatmapComponent implements OnChanges {
  @Input({ required: true }) tracker!: Tracker;
  @Input() entries: Entry[] = [];
  @Input() numberOfWeeks = 17;
  @Output() daySelected = new EventEmitter<string>();

  weeks: Cell[][] = [];
  private readonly unitPipe = new UnitValuePipe();

  ngOnChanges(): void {
    const today = todayIso();
    const byDate = new Map(this.entries.map((e) => [e.date, e.value]));
    const start = addDays(startOfWeek(today), -7 * (this.numberOfWeeks - 1));

    this.weeks = [];
    for (let w = 0; w < this.numberOfWeeks; w++) {
      const week: Cell[] = [];
      for (let d = 0; d < 7; d++) {
        const date = addDays(start, w * 7 + d);
        const value = byDate.get(date) ?? null;
        week.push({ date, value, level: this.level(value), future: date > today });
      }
      this.weeks.push(week);
    }
  }

  tooltip(cell: Cell): string {
    const label = fmt.format(parseIsoDate(cell.date));
    return cell.value === null ? `${label} : aucune saisie` : `${label} : ${this.unitPipe.transform(cell.value, this.tracker.unit)}`;
  }

  /** Intensité de 1 à 4 selon la proximité de l'objectif. */
  private level(value: number | null): number {
    if (value === null) {
      return 0;
    }
    const { dailyGoal: goal, goalType } = this.tracker;
    if (goalType === 'AT_LEAST') {
      const ratio = goal > 0 ? value / goal : 0;
      return ratio >= 1 ? 4 : ratio >= 0.75 ? 3 : ratio >= 0.4 ? 2 : 1;
    }
    // objectif « maximum » : plus on reste sous la limite, plus la case est foncée
    return value <= goal * 0.75 ? 4 : value <= goal ? 3 : value <= goal * 1.25 ? 2 : 1;
  }
}
