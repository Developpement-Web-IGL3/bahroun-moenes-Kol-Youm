import { NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Tracker } from '../../core/models/models';
import { ProgressBarComponent } from '../../shared/components/progress-bar.component';
import { GoalStatusDirective } from '../../shared/directives/goal-status.directive';
import { UnitValuePipe } from '../../shared/pipes/unit-value.pipe';

/**
 * Carte d'un suivi sur le tableau de bord.
 * Composant « de présentation » : il reçoit ses données par @Input
 * et signale les actions par @Output, sans appeler lui-même l'API.
 */
@Component({
  selector: 'app-tracker-card',
  standalone: true,
  imports: [NgIf, NgFor, ProgressBarComponent, GoalStatusDirective, UnitValuePipe],
  templateUrl: './tracker-card.component.html',
  styleUrls: ['./tracker-card.component.scss'],
})
export class TrackerCardComponent {
  @Input({ required: true }) tracker!: Tracker;
  @Input() todayValue = 0;
  @Input() hasEntryToday = false;
  @Input() streak = 0;
  /** 7 derniers jours : true = objectif atteint, false = non atteint, null = pas de saisie. */
  @Input() lastDays: (boolean | null)[] = [];
  @Input() busy = false;

  /** Quantité à ajouter (positive) ou retirer (négative) à la valeur du jour. */
  @Output() add = new EventEmitter<number>();
  @Output() open = new EventEmitter<number>();

  get goalLabel(): string {
    return this.tracker.goalType === 'AT_LEAST' ? 'Objectif' : 'Maximum';
  }
}
