import { NgIf } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

/** Boîte de confirmation réutilisable (suppression d'un suivi, d'une saisie...). */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [NgIf],
  template: `
    <div class="backdrop" *ngIf="open" (click)="cancelled.emit()">
      <div class="dialog card" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>
        <div class="actions">
          <button type="button" class="btn btn-ghost" (click)="cancelled.emit()">Annuler</button>
          <button type="button" class="btn" [class.btn-danger]="danger" (click)="confirmed.emit()">
            {{ confirmLabel }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .backdrop { position: fixed; inset: 0; background: rgb(15 23 42 / .45); display: grid; place-items: center; z-index: 50; padding: 1rem; }
      .dialog { max-width: 420px; width: 100%; padding: 1.5rem; animation: pop .15s ease-out; }
      h3 { margin: 0 0 .5rem; }
      p { color: var(--text-muted); margin: 0 0 1.25rem; }
      .actions { display: flex; justify-content: flex-end; gap: .5rem; }
      @keyframes pop { from { transform: scale(.96); opacity: 0; } }
    `,
  ],
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirmer';
  @Input() message = '';
  @Input() confirmLabel = 'Confirmer';
  @Input() danger = true;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open) {
      this.cancelled.emit();
    }
  }
}
