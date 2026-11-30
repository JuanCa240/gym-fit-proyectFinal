import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [],
    templateUrl: './profile.html',
    styleUrl: './profile.css'
})
export class Profile {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);


    // ==========================================
    // INFORMACIÓN DEL USUARIO
    // ==========================================

    // Signal que contiene el usuario autenticado.
    readonly user = this.authService.user;


    // ==========================================
    // CIERRE DE SESIÓN
    // ==========================================

    logout(): void {

        // Elimina la sesión mediante AuthService.
        this.authService.logout();

        // Redirige hacia la página de inicio.
        this.router.navigate(['/']);

    }

}