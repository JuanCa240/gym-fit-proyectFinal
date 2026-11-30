import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CookieConsentService } from '../../../core/services/cookie-consent.service';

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

  // Obtiene automáticamente el año actual.
  currentYear: number = new Date().getFullYear();

  // Restablece las preferencias de cookies del usuario.
  configureCookies(): void {

    this.cookieConsentService.resetConsent();

  }

}