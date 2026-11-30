import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

// Impide acceder a rutas privadas sin iniciar sesión.

// Protege las rutas que requieren una sesión activa.
export const authGuard: CanActivateFn = () => { // Controla si una ruta puede activarse.

    // Inyección de dependencias.
    const authService = inject(AuthService);
    const router = inject(Router);

    // Permite el acceso si existe una sesión activa.
    if (authService.isAuthenticated()) {

        return true;

    }

    // Redirige hacia Login si no existe una sesión.
    return router.createUrlTree(['/login']);

};