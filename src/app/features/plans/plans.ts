import { Component, inject, effect } from '@angular/core';
import { CookieService } from '../../core/services/cookie.service';
import { CookieConsentService } from '../../core/services/cookie-consent.service';
import {COOKIE_KEYS, COOKIE_DURATION} from '../../core/models/cookie-consent.model';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { MembershipService } from '../../core/services/membership.service';
import { MembershipPlan } from '../../core/models/membership.model';

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './plans.html',
  styleUrl: './plans.css'
})
export class Plans {

  // ==========================================
  // INYECCIÓN DE DEPENDENCIAS
  // ==========================================

  private readonly cookieService = inject(CookieService);
  private readonly cookieConsentService =inject(CookieConsentService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly membershipService = inject(MembershipService);


  // ==========================================
  // MEMBRESÍAS DISPONIBLES
  // ==========================================

  // Arreglo de objetos que contiene las membresías.
  plans = [
    {
      id: 'basico',
      name: 'Básico',
      price: 80000,
      benefits: [
        'Rutinas personalizadas',
        'Bibliotecas de ejercicios',
        'Guardar rutinas'
      ],
      featured: false
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 120000,
      benefits: [
        'Todo lo del plan Básico',
        'Calendario de entrenamiento',
        'Historial de entrenamiento'
      ],
      featured: true
    },
    {
      id: 'vip',
      name: 'VIP',
      price: 180000,
      benefits: [
        'Todo lo del plan Pro',
        'Mapa de nuestras sedes',
        'Guia de alimentación y nutrición'
      ],
      featured: false
    }
  ];

  // Membresías disponibles para activación.
  readonly availablePlans: MembershipPlan[] = [
      'basico',
      'pro',
      'vip'
  ];

  // Comprueba si una membresía está disponible.
  isPlanAvailable(planId: string): boolean {

      return this.availablePlans.some(
          plan => plan === planId
      );

  }


  // ==========================================
  // ESTADO DE LA SELECCIÓN
  // ==========================================

  // Recupera el plan guardado al crear el componente.
  selectedPlanId: string | null = this.getStoredPlan();


  // ==========================================
  // CONSTRUCTOR
  // ==========================================

  constructor() {

    // Reacciona a los cambios del consentimiento.
    effect(() => {

      const isAllowed =
        this.cookieConsentService.optionalCookiesAllowed();

      // Si el usuario acepta las cookies opcionales
      // y ya tiene un plan seleccionado, lo guardamos.
      if (isAllowed && this.selectedPlanId !== null) {

        this.saveSelectedPlan(this.selectedPlanId);

      }

    });

  }


  // ==========================================
  // RECUPERAR EL PLAN ALMACENADO
  // ==========================================

  private getStoredPlan(): string | null {

    // Si no existe consentimiento, no recuperamos
    // ninguna preferencia opcional.
    if (!this.cookieConsentService.optionalCookiesAllowed()) {

      return null;

    }

    // Recupera el identificador almacenado.
    const storedPlan = this.cookieService.get(
      COOKIE_KEYS.SELECTED_PLAN
    );

    // Comprueba que el plan exista en nuestro arreglo.
    const isValidPlan = this.plans.some(
      plan => plan.id === storedPlan
    );

    // Retorna el identificador si es válido.
    return isValidPlan ? storedPlan : null;

  }


  // ==========================================
  // GUARDAR EL PLAN SELECCIONADO
  // ==========================================

  private saveSelectedPlan(planId: string): void {

    // Guarda la preferencia durante 30 días.
    this.cookieService.set(
      COOKIE_KEYS.SELECTED_PLAN,
      planId,
      COOKIE_DURATION.SELECTED_PLAN
    );

  }

  // Controla la visibilidad del modal.
  showLoginModal = false;

  // Controla la visibilidad del modal de confirmación.
  showMembershipModal = false;

  // Mensaje de confirmación de la activación.
  membershipMessage = '';

  // Recupera el objeto completo del plan seleccionado.
  get selectedPlan() {

    return this.plans.find(
      plan => plan.id === this.selectedPlanId
    );

  }

// Consulta la membresía activa del usuario.
get activeMembership() {

  return this.membershipService.getMembership();

}

  // Obtiene el nombre de la membresía seleccionada.
  get selectedPlanName(): string {

    return this.plans.find(
      plan => plan.id === this.selectedPlanId
    )?.name ?? '';

  }

  // ==========================================
  // SELECCIONAR UNA MEMBRESÍA
  // ==========================================

  selectPlan(planId: string): void {

    // Comprueba que la membresía exista.
    const isValidPlan = this.plans.some(
      plan => plan.id === planId
    );

    // Evita abrir el modal del plan que ya está activo.
    if (this.activeMembership?.planId === planId) {
        return;
    }

    if (!isValidPlan) {
      return;
    }

    // Limpia los mensajes anteriores.
    this.membershipMessage = '';

    // Actualiza visualmente la selección.
    this.selectedPlanId = planId;

    // Guarda la preferencia si existe consentimiento.
    if (this.cookieConsentService.optionalCookiesAllowed()) {

      this.saveSelectedPlan(planId);

    }

    // Comprueba si existe una sesión activa.
    if (!this.authService.isAuthenticated()) {

      this.showLoginModal = true;

      return;

    }

    // Abre el modal de confirmación.
    this.showMembershipModal = true;

  }

  // ==========================================
  // MODAL DE INICIO DE SESIÓN
  // ==========================================

  closeLoginModal(): void {

    this.showLoginModal = false;

  }

  goToLogin(): void {

    this.closeLoginModal();

    this.router.navigate(['/login']);

  }

  // ==========================================
// CONFIRMACIÓN DE MEMBRESÍA
// ==========================================

// Cierra el modal de confirmación.
closeMembershipModal(): void {

  this.showMembershipModal = false;

}

// Confirma la activación de la membresía.
  confirmMembership(): void {

      const planId = this.selectedPlanId;

      // Valida el identificador de la membresía.
      if (planId !== 'basico' && planId !== 'pro' && planId !== 'vip') {
          return;
      }

      // Comprueba si el plan está disponible.
      if (!this.isPlanAvailable(planId)) {
          return;
      }

      // Comprueba si el usuario ya tiene una membresía.
      const isChangingPlan = this.activeMembership !== null;

      // Activa o reemplaza la membresía existente.
      const activated = this.membershipService.activateMembership(
          planId
      );

      if (!activated) {

          this.closeMembershipModal();
          this.showLoginModal = true;

          return;

      }

      // Muestra el mensaje correspondiente.
      this.membershipMessage = isChangingPlan
          ? '¡Tu membresía se ha cambiado correctamente!'
          : '¡Tu membresía se ha activado correctamente!';

      // Cierra el modal.
      this.closeMembershipModal();

  }
}

