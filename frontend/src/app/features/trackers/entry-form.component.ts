import { NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnChanges, Output, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { apiMessage } from '../../core/interceptors/error.interceptor';
import { Entry, Tracker } from '../../core/models/models';
import { EntryService } from '../../core/services/entry.service';
import { todayIso } from '../../core/utils/date.utils';
import { maxForUnit, notInFutureValidator } from '../../shared/validators/custom-validators';

/**
 * Formulaire de saisie d'une journée (ajout ou modification).
 * Si une saisie existe déjà pour la date choisie, elle est mise à jour au lieu d'être dupliquée.
 */
@Component({
  selector: 'app-entry-form',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule],
  templateUrl: './entry-form.component.html',
})
export class EntryFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly entryService = inject(EntryService);

  @Input({ required: true }) tracker!: Tracker;
  /** Saisie à modifier (null = nouvelle saisie). */
  @Input() entry: Entry | null = null;
  @Input() date = todayIso();
  @Output() saved = new EventEmitter<Entry>();
  @Output() cancelled = new EventEmitter<void>();

  readonly today = todayIso();
  readonly submitting = signal(false);
  readonly serverError = signal<string | null>(null);
  maxValue = 1_000_000;

  readonly form = this.fb.group({
    date: [todayIso(), [Validators.required, notInFutureValidator()]],
    value: [null as number | null, [Validators.required, Validators.min(0)]],
    note: ['', Validators.maxLength(255)],
  });

  get c() {
    return this.form.controls;
  }

  ngOnChanges(): void {
    // Valeur maximale réaliste selon l'unité (24 h, 1440 min...)
    this.maxValue = maxForUnit(this.tracker?.unit) ?? 1_000_000;
    this.c.value.setValidators([Validators.required, Validators.min(0), Validators.max(this.maxValue)]);

    const existing = this.entry ?? this.entryService.find(this.tracker.id, this.date);
    this.form.reset({
      date: existing?.date ?? this.date,
      value: existing?.value ?? null,
      note: existing?.note ?? '',
    });
    this.serverError.set(null);
  }

  get isEdit(): boolean {
    const date = this.c.date.value;
    return !!this.entry || (!!date && !!this.entryService.find(this.tracker.id, date));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { date, value, note } = this.form.getRawValue();
    const payload = { date: date!, value: Number(value), note: note?.trim() || null };

    // Mise à jour si la saisie existe (édition, ou même jour déjà saisi), sinon création
    const target = this.entry ?? this.entryService.find(this.tracker.id, payload.date);
    const request$ = target
      ? this.entryService.update(target.id, payload)
      : this.entryService.create(this.tracker.id, payload);

    this.submitting.set(true);
    this.serverError.set(null);
    request$.subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.saved.emit(saved);
      },
      error: (err: HttpErrorResponse) => {
        this.submitting.set(false);
        this.serverError.set(apiMessage(err) ?? 'Enregistrement impossible.');
      },
    });
  }
}
