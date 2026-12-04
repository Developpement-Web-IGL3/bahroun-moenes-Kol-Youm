import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page narrow" style="text-align: center; padding-top: 4rem">
      <div style="font-size: 3rem">🧭</div>
      <h1>Page introuvable</h1>
      <p class="muted">L'adresse demandée n'existe pas.</p>
      <a routerLink="/" class="btn">Retour à l'accueil</a>
    </section>
  `,
})
export class NotFoundComponent {}
