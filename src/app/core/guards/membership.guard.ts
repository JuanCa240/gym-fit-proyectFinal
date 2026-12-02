import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { MembershipService } from '../services/membership.service';
import { MembershipPlan } from '../models/membership.model';

// Protege las rutas según el nivel de membresía requerido.
export const membershipGuard: CanActivateFn = (route) => {

    // Inyección de dependencias.
    const membershipService = inject(MembershipService);
    const router = inject(Router);

    // Recupera el plan mínimo requerido por la ruta.
    const requiredPlan = route.data['requiredPlan'];

    // Comprueba que la ruta tenga un plan válido.
    if (requiredPlan === 'basico' || requiredPlan === 'pro' || requiredPlan === 'vip') {

        const plan: MembershipPlan = requiredPlan;

        // Permite acceder si tiene el nivel necesario.
        if (membershipService.hasAccess(plan)) {
            return true;
        }
    }

    // Redirige hacia los planes si no tiene acceso.
    return router.createUrlTree(['/'], {
        fragment: 'planes'
    });

};