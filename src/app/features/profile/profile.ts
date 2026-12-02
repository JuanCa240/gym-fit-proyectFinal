import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { MembershipService } from '../../core/services/membership.service';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './profile.html',
    styleUrl: './profile.css'
})
export class Profile {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly authService = inject(AuthService);
    private readonly membershipService = inject(MembershipService);
    private readonly router = inject(Router);


    // ==========================================
    // INFORMACIÓN DEL USUARIO
    // ==========================================

    readonly user = this.authService.user;

    readonly membership = this.membershipService.membership;


    // ==========================================
    // ESTADO DE LA MEMBRESÍA
    // ==========================================

    showCancelModal = false;

    membershipMessage = '';

    // Obtiene el nombre del plan activo.
    get membershipName(): string {

        switch (this.membership()?.planId) {

            case 'basico':
                return 'Básico';

            case 'pro':
                return 'Pro';

            case 'vip':
                return 'VIP';

            default:
                return 'Sin membresía';
        }
    }


    // ==========================================
    // DESACTIVACIÓN DE MEMBRESÍA
    // ==========================================

    openCancelModal(): void {
        if (!this.membership()) {
            return;
        }
        this.showCancelModal = true;
    }

    closeCancelModal(): void {
        this.showCancelModal = false;
    }

    confirmCancellation(): void {
        if (!this.membership()) {

            this.closeCancelModal();
            return;
        }

        // Elimina únicamente la membresía actual.
        this.membershipService.cancelMembership();

        // Muestra un mensaje de confirmación.
        this.membershipMessage =
            'Tu membresía se ha desactivado correctamente.';

        this.closeCancelModal();
    }

    // ==========================================
    // CIERRE DE SESIÓN
    // ==========================================

    logout(): void {
        this.authService.logout();
        this.router.navigate(['/']);
    }

}