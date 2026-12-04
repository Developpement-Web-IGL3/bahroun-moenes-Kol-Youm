import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_URL } from '../api.config';
import { AuthService } from '../services/auth.service';

/**
 * Ajoute automatiquement "Authorization: Bearer <token>" à chaque appel vers notre API.
 * Ainsi, aucun service n'a besoin de gérer le jeton lui-même.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token;
  if (token && req.url.startsWith(API_URL)) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req);
};
