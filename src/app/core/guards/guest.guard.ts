import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

// Impide acceder a Login y Register cuando ya existe una sesión.

// Protege las rutas exclusivas para usuarios sin sesión.
export const guestGuard: CanActivateFn = () => {

    // Inyección de dependencias.
    const authService = inject(AuthService);
    const router = inject(Router);

    // Si existe una sesión, redirige hacia Inicio.
    if (authService.isAuthenticated()) {

        return router.createUrlTree(['/']);

    }

    // Permite acceder si no existe una sesión.
    return true;

};