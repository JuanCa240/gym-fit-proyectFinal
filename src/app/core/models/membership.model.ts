// Identificadores de las membresías disponibles.
export type MembershipPlan = 'basico' | 'pro' | 'vip';

// Representa la membresía de un usuario.
export interface Membership {

    userId: string;
    planId: MembershipPlan;
    activatedAt: string;

}