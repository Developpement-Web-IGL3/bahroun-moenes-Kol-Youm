import { NgIf } from '@angular/common';
import { Component, Input } from '@angular/core';

/** Carte affichant un indicateur (moyenne, record, taux de réussite...). */
@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [NgIf],
  template: `
    <div class="stat card">
      <span class="label">{{ icon }} {{ label }}</span>
      <strong class="value">{{ value }}</strong>
      <span class="hint" *ngIf="trend !== null; else plainHint" [class.good]="isGood" [class.bad]="!isGood && trend !== 0">
        {{ trend > 0 ? '▲' : trend < 0 ? '▼' : '■' }} {{ trend > 0 ? '+' : '' }}{{ trend }} % vs période préc.
      </span>
      <ng-template #plainHint><span class="hint">{{ hint }}</span></ng-template>
    </div>
  `,
  styles: [
    `
      .stat { display: flex; flex-direction: column; gap: .25rem; padding: 1rem 1.1rem; }
      .label { font-size: .8rem; color: var(--text-muted); }
      .value { font-size: 1.45rem; font-weight: 700; letter-spacing: -.02em; }
      .hint { font-size: .78rem; color: var(--text-muted); }
      .good { color: var(--success); }
      .bad { color: var(--danger); }
    `,
  ],
})
export class StatCardComponent {
  @Input({ required: true }) label = '';
  @Input({ required: true }) value: string | number = '';
  @Input() icon = '';
  @Input() hint = '';
  @Input() trend: number | null = null;
  /** 'up' si une hausse est une bonne nouvelle, 'down' sinon (ex. temps d'écran). */
  @Input() goodDirection: 'up' | 'down' = 'up';

  get isGood(): boolean {
    if (this.trend === null || this.trend === 0) {
      return false;
    }
    return this.goodDirection === 'up' ? this.trend > 0 : this.trend < 0;
  }
}
