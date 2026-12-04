import { NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Entry, Tracker } from '../../core/models/models';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { GoalStatusDirective } from '../../shared/directives/goal-status.directive';
import { RelativeDatePipe } from '../../shared/pipes/relative-date.pipe';
import { UnitValuePipe } from '../../shared/pipes/unit-value.pipe';

/** Historique des saisies (de la plus récente à la plus ancienne), avec modification / suppression. */
@Component({
  selector: 'app-entry-list',
  standalone: true,
  imports: [NgIf, NgFor, UnitValuePipe, RelativeDatePipe, GoalStatusDirective, EmptyStateComponent],
  template: `
    <app-empty-state
      *ngIf="!entries.length"
      icon="📝"
      title="Aucune saisie"
      message="Ajoutez votre première valeur avec le bouton « Saisir »."
    ></app-empty-state>

    <ul class="entries" *ngIf="entries.length">
      <li *ngFor="let entry of entries.slice(0, limit); trackBy: trackById">
        <div class="info">
          <span class="date">{{ entry.date | relativeDate }}</span>
          <span class="note" *ngIf="entry.note">{{ entry.note }}</span>
        </div>
        <strong [appGoalStatus]="entry.value" [goal]="tracker.dailyGoal" [goalType]="tracker.goalType">
          {{ entry.value | unitValue: tracker.unit }}
        </strong>
        <div class="row-actions">
          <button type="button" class="icon-btn" title="Modifier" (click)="edit.emit(entry)">✏️</button>
          <button type="button" class="icon-btn" title="Supprimer" (click)="remove.emit(entry)">🗑️</button>
        </div>
      </li>
    </ul>
    <button type="button" class="btn btn-ghost btn-block" *ngIf="entries.length > limit" (click)="limit = limit + 10">
      Voir plus ({{ entries.length - limit }} restantes)
    </button>
  `,
  styles: [
    `
      .entries { list-style: none; margin: 0; padding: 0; }
      li { display: flex; align-items: center; gap: .75rem; padding: .7rem .25rem; border-bottom: 1px solid var(--border); }
      li:last-child { border-bottom: none; }
      .info { flex: 1; display: flex; flex-direction: column; min-width: 0; }
      .date { font-weight: 500; }
      .note { font-size: .8rem; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .row-actions { display: flex; gap: .15rem; }
    `,
  ],
})
export class EntryListComponent {
  @Input({ required: true }) tracker!: Tracker;
  @Input() entries: Entry[] = [];
  @Output() edit = new EventEmitter<Entry>();
  @Output() remove = new EventEmitter<Entry>();

  limit = 10;

  trackById(_: number, entry: Entry): number {
    return entry.id;
  }
}
