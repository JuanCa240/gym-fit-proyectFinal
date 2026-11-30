import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { MembershipService } from '../services/membership.service';

// Protege las rutas que requieren una membresía activa.
export const membershipGuard: CanActivateFn = () => {

    const membershipService = inject(MembershipService);
    const router = inject(Router);

    // Permite acceder si el usuario tiene una membresía.
    if (membershipService.hasMembership()) {

        return true;

    }

    // Redirige hacia la sección de planes.
    return router.createUrlTree(['/'], {

        fragment: 'planes'

    });

};