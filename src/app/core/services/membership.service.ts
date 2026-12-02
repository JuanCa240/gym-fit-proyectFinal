import { Injectable, inject, signal, computed } from '@angular/core';
import { AuthService } from './auth.service';
import {Membership,MembershipPlan,PLAN_LEVELS} from '../models/membership.model';

@Injectable({
    providedIn: 'root'
})
export class MembershipService {

    private readonly authService = inject(AuthService);

    private readonly MEMBERSHIPS_KEY = 'tugym_memberships';


    // ==========================================
    // ESTADO REACTIVO DE MEMBRESÍAS
    // ==========================================

    // Almacena las membresías existentes.
    private readonly memberships = signal<Membership[]>(
        this.getMemberships()
    );

    // Obtiene automáticamente la membresía del usuario actual.
    readonly membership = computed<Membership | null>(() => {

        const user = this.authService.user();

        if (!user) {

            return null;

        }

        return this.memberships().find(
            membership => membership.userId === user.id
        ) ?? null;

    });

    // Obtiene el nivel de acceso del usuario actual.
    readonly membershipLevel = computed<number>(() => {

        const membership = this.membership();

        // Si no tiene membresía, su nivel es cero.
        if (!membership) {

            return 0;

        }

        return PLAN_LEVELS[membership.planId] ?? 0;

    });


    // ==========================================
    // ALMACENAMIENTO DE MEMBRESÍAS
    // ==========================================

    private getMemberships(): Membership[] {

        const memberships = localStorage.getItem(
            this.MEMBERSHIPS_KEY
        );

        return memberships ? JSON.parse(memberships) : [];

    }

    private saveMemberships(memberships: Membership[]): void {

        // Guarda las membresías en localStorage.
        localStorage.setItem(
            this.MEMBERSHIPS_KEY,
            JSON.stringify(memberships)
        );

        // Actualiza el estado reactivo.
        this.memberships.set(memberships);

    }


    // ==========================================
    // ACTIVAR MEMBRESÍA
    // ==========================================

    activateMembership(planId: MembershipPlan): boolean {

        const user = this.authService.user();

        if (!user) {

            return false;

        }

        // Crea una copia del arreglo actual.
        const memberships = [...this.memberships()];

        const existingIndex = memberships.findIndex(
            membership => membership.userId === user.id
        );

        // Evita duplicar una membresía existente.
        if (
            existingIndex !== -1 &&
            memberships[existingIndex].planId === planId
        ) {

            return true;

        }

        const newMembership: Membership = {

            userId: user.id,
            planId: planId,
            activatedAt: new Date().toISOString()

        };

        // Reemplaza o agrega la membresía.
        if (existingIndex !== -1) {

            memberships[existingIndex] = newMembership;

        } else {

            memberships.push(newMembership);

        }

        this.saveMemberships(memberships);

        return true;

    }


    // ==========================================
    // CONSULTAR MEMBRESÍA
    // ==========================================

    getMembership(): Membership | null {

        return this.membership();

    }


    // ==========================================
    // VERIFICAR MEMBRESÍA
    // ==========================================

    hasMembership(): boolean {

        return this.membership() !== null;

    }

    // ==========================================
    // VERIFICAR NIVEL DE ACCESO
    // ==========================================

    // Comprueba si el usuario tiene el nivel requerido.
    hasAccess(requiredPlan: MembershipPlan): boolean {

        const requiredLevel = PLAN_LEVELS[requiredPlan];

        return this.membershipLevel() >= requiredLevel;

    }


    // ==========================================
    // CANCELAR MEMBRESÍA
    // ==========================================

    cancelMembership(): void {

        const user = this.authService.user();

        if (!user) {

            return;

        }

        const memberships = this.memberships().filter(
            membership => membership.userId !== user.id
        );

        this.saveMemberships(memberships);

    }

}