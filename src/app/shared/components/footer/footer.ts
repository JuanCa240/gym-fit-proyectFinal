import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CookieConsentService } from '../../../core/services/cookie-consent.service';
import { MembershipService } from '../../../core/services/membership.service';
import { MembershipPlan } from '../../../core/models/membership.model';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css'
})
export class Footer {

  // Inyecta el servicio encargado del consentimiento.
  private readonly cookieConsentService = inject(CookieConsentService);

  // Inyecta el servicio de membresías para controlar enlaces condicionales.
  private readonly membershipService = inject(MembershipService);

  // Obtiene automáticamente el año actual.
  currentYear: number = new Date().getFullYear();

  // Comprueba si el usuario tiene el nivel de membresía requerido.
  hasAccess(requiredPlan: MembershipPlan): boolean {

    return this.membershipService.hasAccess(requiredPlan);

  }

  // Restablece las preferencias de cookies del usuario.
  configureCookies(): void {

    this.cookieConsentService.resetConsent();

  }

}