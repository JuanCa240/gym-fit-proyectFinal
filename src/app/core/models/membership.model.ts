// Identificadores de las membresías disponibles.
export type MembershipPlan = 'basico' | 'pro' | 'vip';


// ==========================================
// JERARQUÍA DE MEMBRESÍAS
// ==========================================

// Define el nivel de acceso de cada plan.
export const PLAN_LEVELS: Record<MembershipPlan, number> = {

    basico: 1,
    pro: 2,
    vip: 3

};


// Representa la membresía de un usuario.
export interface Membership {

    userId: string;
    planId: MembershipPlan;
    activatedAt: string;

}