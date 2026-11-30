import { Component, inject, effect } from '@angular/core';
import { CookieService } from '../../core/services/cookie.service';
import { CookieConsentService } from '../../core/services/cookie-consent.service';
import {COOKIE_KEYS, COOKIE_DURATION} from '../../core/models/cookie-consent.model';

@Component({
  selector: 'app-plans',
  standalone: true,
  imports: [],
  templateUrl: './plans.html',
  styleUrl: './plans.css'
})
export class Plans {

  // ==========================================
  // INYECCIÓN DE DEPENDENCIAS
  // ==========================================

  private readonly cookieService = inject(CookieService);

  private readonly cookieConsentService =
    inject(CookieConsentService);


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
        'Acceso a máquinas',
        'Zona de cardio',
        'Lockers'
      ],
      featured: false
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 120000,
      benefits: [
        'Todo lo del plan Básico',
        'Entrenador personalizado',
        'Asesoría nutricional'
      ],
      featured: true
    },
    {
      id: 'vip',
      name: 'VIP',
      price: 180000,
      benefits: [
        'Todo lo del plan Pro',
        'Acceso 24/7',
        'Invitado mensual'
      ],
      featured: false
    }
  ];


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


  // ==========================================
  // SELECCIONAR UNA MEMBRESÍA
  // ==========================================

  selectPlan(planId: string): void {

    // Comprueba que el identificador corresponda
    // a una membresía disponible.
    const isValidPlan = this.plans.some(
      plan => plan.id === planId
    );

    if (!isValidPlan) {

      return;

    }

    // Actualiza la membresía seleccionada.
    this.selectedPlanId = planId;

    // Guarda la selección únicamente si el usuario
    // permite las cookies opcionales.
    if (this.cookieConsentService.optionalCookiesAllowed()) {

      this.saveSelectedPlan(planId);

    }

  }

}