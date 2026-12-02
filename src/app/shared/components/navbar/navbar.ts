import { Component, inject, HostListener } from '@angular/core';
import { RouterLink, Router, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MembershipService } from '../../../core/services/membership.service';
import { MembershipPlan } from '../../../core/models/membership.model';

@Component({
    selector: 'app-navbar',
    standalone: true,
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './navbar.html',
    styleUrl: './navbar.css'
})
export class Navbar {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly membershipService = inject(MembershipService);


    // ==========================================
    // ESTADO DEL NAVBAR
    // ==========================================

    // Signal que contiene el usuario autenticado.
    readonly user = this.authService.user;


    // Indica si el menú móvil está abierto.
    menuOpen: boolean = false;

    // Indica si el menú del usuario está abierto.
    userMenuOpen: boolean = false;

    // ==========================================
    // PERMISOS DE NAVEGACIÓN
    // ==========================================

    // Comprueba si el usuario tiene el nivel de membresía requerido.
    hasAccess(requiredPlan: MembershipPlan): boolean {

        return this.membershipService.hasAccess(requiredPlan);

    }

    // ==========================================
    // MENÚ DE NAVEGACIÓN MÓVIL
    // ==========================================

    // Alterna el estado del menú móvil.
    toggleMenu(): void {

        this.menuOpen = !this.menuOpen;

        // Cierra el menú del usuario.
        this.closeUserMenu();

    }

    // Cierra los menús al seleccionar una opción.
    closeMenu(): void {

        this.menuOpen = false;
        this.closeUserMenu();

    }


    // ==========================================
    // MENÚ DEL USUARIO
    // ==========================================

    // Alterna el menú desplegable del usuario.
    toggleUserMenu(): void {

        this.userMenuOpen = !this.userMenuOpen;

    }

    // Cierra el menú desplegable del usuario.
    closeUserMenu(): void {

        this.userMenuOpen = false;

    }

    // Cierra el menú al hacer clic fuera de él.
    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {

        const target = event.target;

        if (
            target instanceof Element &&
            !target.closest('.user-menu')
        ) {

            this.closeUserMenu();

        }

    }

    // Permite cerrar los menús con la tecla Escape.
    @HostListener('document:keydown.escape')
    onEscape(): void {

        this.closeMenu();

    }


    // ==========================================
    // CIERRE DE SESIÓN
    // ==========================================

    logout(): void {

        // Elimina la sesión mediante AuthService.
        this.authService.logout();

        // Cierra los menús.
        this.closeMenu();

        // Redirige hacia la página de inicio.
        this.router.navigate(['/']);

    }

}