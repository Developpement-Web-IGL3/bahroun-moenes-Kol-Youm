import { NgFor } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NotificationService } from '../../core/services/notification.service';

/** Affiche les notifications du NotificationService (lecture d'un signal). */
@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [NgFor],
  template: `
    <div class="toasts" aria-live="polite">
      <div *ngFor="let toast of notifications.toasts(); trackBy: trackById" class="toast" [class]="'toast toast-' + toast.type">
        <span>{{ toast.message }}</span>
        <button type="button" aria-label="Fermer" (click)="notifications.dismiss(toast.id)">×</button>
      </div>
    </div>
  `,
  styles: [
    `
      .toasts { position: fixed; bottom: 1rem; right: 1rem; display: flex; flex-direction: column; gap: .5rem; z-index: 100; max-width: min(380px, calc(100vw - 2rem)); }
      .toast { display: flex; gap: .75rem; align-items: center; justify-content: space-between; padding: .75rem 1rem;
               border-radius: 12px; color: #fff; box-shadow: var(--shadow); animation: slide .2s ease-out; font-size: .9rem; }
      .toast-success { background: #15803d; }
      .toast-error { background: #b91c1c; }
      .toast-info { background: #334155; }
      button { background: none; border: none; color: inherit; font-size: 1.2rem; cursor: pointer; line-height: 1; }
      @keyframes slide { from { transform: translateY(10px); opacity: 0; } }
    `,
  ],
})
export class ToastContainerComponent {
  readonly notifications = inject(NotificationService);

  trackById(_: number, toast: { id: number }): number {
    return toast.id;
  }
}
