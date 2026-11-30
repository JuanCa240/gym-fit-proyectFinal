import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { Membership, MembershipPlan } from '../models/membership.model';

@Injectable({
    providedIn: 'root'
})
export class MembershipService {

    // Inyección del servicio de autenticación.
    private readonly authService = inject(AuthService);

    // Clave utilizada en localStorage.
    private readonly MEMBERSHIPS_KEY = 'tugym_memberships';


    // ==========================================
    // ALMACENAMIENTO DE MEMBRESÍAS
    // ==========================================

    // Recupera todas las membresías almacenadas.
    private getMemberships(): Membership[] {

        const memberships = localStorage.getItem(
            this.MEMBERSHIPS_KEY
        );

        return memberships ? JSON.parse(memberships) : [];

    }

    // Guarda el arreglo de membresías.
    private saveMemberships(memberships: Membership[]): void {

        localStorage.setItem(
            this.MEMBERSHIPS_KEY,
            JSON.stringify(memberships)
        );

    }


    // ==========================================
    // ACTIVAR MEMBRESÍA
    // ==========================================

    activateMembership(planId: MembershipPlan): boolean {

        // Recupera el usuario autenticado.
        const user = this.authService.user();

        // No permite activar membresías sin sesión.
        if (!user) {

            return false;

        }

        // Recupera las membresías existentes.
        const memberships = this.getMemberships();

        // Busca si el usuario ya tiene una membresía.
        const existingIndex = memberships.findIndex(
            membership => membership.userId === user.id
        );

        // Si ya tiene el mismo plan, no lo duplicamos.
        if (
            existingIndex !== -1 &&
            memberships[existingIndex].planId === planId
        ) {

            return true;

        }

        // Construye la nueva membresía.
        const newMembership: Membership = {

            userId: user.id,
            planId: planId,
            activatedAt: new Date().toISOString()

        };

        // Si ya existe una membresía, la reemplaza.
        if (existingIndex !== -1) {

            memberships[existingIndex] = newMembership;

        } else {

            // Si no existe, agrega una nueva.
            memberships.push(newMembership);

        }

        // Actualiza localStorage.
        this.saveMemberships(memberships);

        return true;

    }


    // ==========================================
    // CONSULTAR MEMBRESÍA
    // ==========================================

    getMembership(): Membership | null {

        const user = this.authService.user();

        if (!user) {

            return null;

        }

        // Busca únicamente la membresía del usuario actual.
        const membership = this.getMemberships().find(
            membership => membership.userId === user.id
        );

        return membership ?? null;

    }


    // ==========================================
    // VERIFICAR MEMBRESÍA
    // ==========================================

    hasMembership(): boolean {

        return this.getMembership() !== null;

    }


    // ==========================================
    // CANCELAR MEMBRESÍA
    // ==========================================

    cancelMembership(): void {

        const user = this.authService.user();

        if (!user) {

            return;

        }

        // Conserva las membresías de los demás usuarios.
        const memberships = this.getMemberships().filter(
            membership => membership.userId !== user.id
        );

        // Actualiza localStorage.
        this.saveMemberships(memberships);

    }

}