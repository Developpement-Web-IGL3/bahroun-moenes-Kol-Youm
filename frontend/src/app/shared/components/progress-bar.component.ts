import { Component, Input } from '@angular/core';
import { GoalType } from '../../core/models/models';

/** Barre de progression vers l'objectif du jour. */
@Component({
  selector: 'app-progress-bar',
  standalone: true,
  template: `
    <div class="track" role="progressbar" [attr.aria-valuenow]="percent" aria-valuemin="0" aria-valuemax="100">
      <div class="fill" [style.width.%]="width" [style.background]="over ? 'var(--danger)' : color"></div>
    </div>
  `,
  styles: [
    `
      .track { height: 10px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
      .fill { height: 100%; border-radius: inherit; transition: width .4s ease; }
    `,
  ],
})
export class ProgressBarComponent {
  @Input() value = 0;
  @Input() goal = 1;
  @Input() goalType: GoalType = 'AT_LEAST';
  @Input() color = 'var(--primary)';

  get percent(): number {
    return this.goal > 0 ? Math.round((this.value / this.goal) * 100) : 0;
  }

  get width(): number {
    return Math.min(this.percent, 100);
  }

  /** Pour un objectif « maximum », la barre devient rouge en cas de dépassement. */
  get over(): boolean {
    return this.goalType === 'AT_MOST' && this.value > this.goal;
  }
}
