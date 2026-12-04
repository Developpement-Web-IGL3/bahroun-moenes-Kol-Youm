import { NgFor, NgIf } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GoalType, TrackerPayload } from '../../core/models/models';
import { goalConsistencyValidator } from '../../shared/validators/custom-validators';
import { UnitValuePipe } from '../../shared/pipes/unit-value.pipe';

export const ICONS = ['💧', '😴', '📚', '🍎', '👟', '🏃', '📖', '🧘', '📱', '☕', '🎸', '🧹', '💊', '🚭', '💰', '✍️', '🥗', '🌞', '🎯', '📊'];
export const COLORS = ['#0ea5e9', '#6366f1', '#f59e0b', '#ef4444', '#22c55e', '#14b8a6', '#a855f7', '#ec4899', '#64748b', '#0d9488'];

/**
 * Formulaire réactif réutilisé pour la création ET la modification d'un suivi.
 * - @Input initial : valeurs de départ (modèle choisi ou suivi existant)
 * - @Output save   : émet les données validées ; c'est le parent qui appelle l'API.
 */
@Component({
  selector: 'app-tracker-form',
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, UnitValuePipe],
  templateUrl: './tracker-form.component.html',
  styleUrls: ['./tracker-form.component.scss'],
})
export class TrackerFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() initial: Partial<TrackerPayload> | null = null;
  @Input() submitLabel = 'Enregistrer';
  @Input() submitting = false;
  @Input() serverErrors: Record<string, string> | null = null;
  @Output() save = new EventEmitter<TrackerPayload>();
  @Output() cancel = new EventEmitter<void>();

  readonly icons = ICONS;
  readonly colors = COLORS;

  readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.maxLength(50)]],
      icon: ['📊'],
      color: ['#0d9488', Validators.pattern(/^#[0-9a-fA-F]{6}$/)],
      unit: ['', [Validators.required, Validators.maxLength(20)]],
      category: ['CUSTOM'],
      goalType: ['AT_LEAST' as GoalType, Validators.required],
      dailyGoal: [1, [Validators.required, Validators.min(0.01), Validators.max(1_000_000)]],
      step: [1, [Validators.required, Validators.min(0.01)]],
    },
    { validators: goalConsistencyValidator() }
  );

  get c() {
    return this.form.controls;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initial'] && this.initial) {
      this.form.patchValue(this.initial);
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({ ...v, name: v.name.trim(), unit: v.unit.trim(), dailyGoal: Number(v.dailyGoal), step: Number(v.step) });
  }
}
