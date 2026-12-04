import { Directive, HostBinding, Input } from '@angular/core';
import { GoalType } from '../../core/models/models';

/**
 * Directive d'attribut personnalisée : colore un élément selon l'atteinte de l'objectif.
 *   <span [appGoalStatus]="valeur" [goal]="2" goalType="AT_LEAST">...</span>
 * Ajoute la classe goal-met, goal-close ou goal-far (définies dans styles.scss).
 */
@Directive({ selector: '[appGoalStatus]', standalone: true })
export class GoalStatusDirective {
  @Input('appGoalStatus') value: number | null | undefined = null;
  @Input() goal = 0;
  @Input() goalType: GoalType = 'AT_LEAST';

  private get status(): 'met' | 'close' | 'far' | 'none' {
    if (this.value === null || this.value === undefined || this.goal <= 0) {
      return 'none';
    }
    const ratio = this.value / this.goal;
    if (this.goalType === 'AT_LEAST') {
      return ratio >= 1 ? 'met' : ratio >= 0.7 ? 'close' : 'far';
    }
    return ratio <= 1 ? 'met' : ratio <= 1.2 ? 'close' : 'far';
  }

  @HostBinding('class.goal-met') get met(): boolean {
    return this.status === 'met';
  }

  @HostBinding('class.goal-close') get close(): boolean {
    return this.status === 'close';
  }

  @HostBinding('class.goal-far') get far(): boolean {
    return this.status === 'far';
  }
}
