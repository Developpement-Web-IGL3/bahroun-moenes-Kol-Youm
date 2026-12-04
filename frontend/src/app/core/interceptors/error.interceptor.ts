import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/models';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Gestion centralisée des erreurs HTTP :
 * - 0   : serveur injoignable ;
 * - 401 : session expirée -> déconnexion et retour à la page de connexion ;
 * - 403 / 404 / 5xx : message d'erreur global.
 * Les erreurs 400 et 409 sont laissées aux formulaires, qui affichent un message précis.
 * L'erreur est toujours renvoyée pour que le composant puisse aussi réagir.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notify = inject(NotificationService);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        const isLoginCall = req.url.includes('/auth/login');
        switch (true) {
          case err.status === 0:
            notify.error('Impossible de joindre le serveur. Vérifiez que l\'API est démarrée.');
            break;
          case err.status === 401 && !isLoginCall:
            notify.error('Votre session a expiré, veuillez vous reconnecter.');
            auth.logout();
            break;
          case err.status === 403:
            notify.error('Vous n\'avez pas accès à cette ressource.');
            break;
          case err.status === 404:
            notify.error(apiMessage(err) ?? 'Élément introuvable.');
            break;
          case err.status >= 500:
            notify.error('Une erreur est survenue sur le serveur.');
            break;
        }
      }
      return throwError(() => err);
    })
  );
};

/** Message d'erreur envoyé par l'API (format ErrorResponse), s'il existe. */
export function apiMessage(err: unknown): string | null {
  if (err instanceof HttpErrorResponse && err.error && typeof err.error === 'object') {
    return (err.error as ApiError).message ?? null;
  }
  return null;
}
