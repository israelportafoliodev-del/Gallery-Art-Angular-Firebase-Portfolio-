import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  try {
    if (await auth.isAdmin()) return true;
  } catch (error) {
    console.error('No se pudo verificar el acceso administrativo:', error);
  }

  return router.createUrlTree(['/login']);
};
