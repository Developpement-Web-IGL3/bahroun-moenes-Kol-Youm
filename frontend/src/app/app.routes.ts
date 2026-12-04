import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guards';

/**
 * Routes de l'application. Les pages sont chargées à la demande (lazy loading)
 * avec loadComponent, ce qui allège le chargement initial.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },

  // Pages publiques (inaccessibles une fois connecté)
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Connexion · Kol-Youm',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    canActivate: [guestGuard],
    title: 'Inscription · Kol-Youm',
    loadComponent: () => import('./features/auth/register.component').then((m) => m.RegisterComponent),
  },

  // Pages protégées par authGuard
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        title: 'Tableau de bord · Kol-Youm',
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'trackers/new',
        title: 'Nouveau suivi · Kol-Youm',
        loadComponent: () => import('./features/trackers/tracker-new.component').then((m) => m.TrackerNewComponent),
      },
      {
        path: 'trackers/:id',
        title: 'Suivi · Kol-Youm',
        loadComponent: () =>
          import('./features/trackers/tracker-detail.component').then((m) => m.TrackerDetailComponent),
      },
      {
        path: 'trackers/:id/edit',
        title: 'Modifier le suivi · Kol-Youm',
        loadComponent: () => import('./features/trackers/tracker-edit.component').then((m) => m.TrackerEditComponent),
      },
      {
        path: 'insights',
        title: 'Analyses · Kol-Youm',
        loadComponent: () => import('./features/insights/insights.component').then((m) => m.InsightsComponent),
      },
    ],
  },

  {
    path: '**',
    title: 'Page introuvable · Kol-Youm',
    loadComponent: () => import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
