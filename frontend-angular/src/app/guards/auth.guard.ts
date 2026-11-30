import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Protege las rutas del panel: requiere token vigente y rol admin. */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.estaAutenticadoComoAdmin()) return true;
  auth.logout(false);
  return router.createUrlTree(['/login']);
};

/** Si ya hay sesión válida, evita volver a mostrar el login. */
export const loginGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.estaAutenticadoComoAdmin() ? router.createUrlTree(['/dashboard']) : true;
};
