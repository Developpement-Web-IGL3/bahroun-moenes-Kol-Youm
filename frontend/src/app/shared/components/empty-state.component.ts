import { Component, Input } from '@angular/core';

/** Message affiché quand une liste est vide. Le contenu projeté (ng-content) sert de bouton d'action. */
@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty card">
      <div class="icon">{{ icon }}</div>
      <h3>{{ title }}</h3>
      <p>{{ message }}</p>
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      .empty { text-align: center; padding: 2.5rem 1.5rem; }
      .icon { font-size: 2.5rem; }
      h3 { margin: .5rem 0 .25rem; }
      p { color: var(--text-muted); margin: 0 auto 1.25rem; max-width: 420px; }
    `,
  ],
})
export class EmptyStateComponent {
  @Input() icon = '🌱';
  @Input() title = '';
  @Input() message = '';
}
