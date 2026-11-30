import { Component, inject } from '@angular/core';

import { CookieConsentService } from '../../../core/services/cookie-consent.service';

@Component({
    selector: 'app-cookie-banner',
    standalone: true,
    imports: [],
    templateUrl: './cookie-banner.html',
    styleUrl: './cookie-banner.css'
})
export class CookieBanner {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly cookieConsentService = inject(CookieConsentService);

    // ==========================================
    // ESTADO DEL BANNER
    // ==========================================

    // Signal calculado que determina si se muestra el banner.
    readonly showBanner = this.cookieConsentService.showBanner;

    // ==========================================
    // ACEPTAR TODAS LAS COOKIES
    // ==========================================

    acceptAll(): void {
        this.cookieConsentService.acceptAll();
    }

    // ==========================================
    // ACEPTAR SOLO LAS NECESARIAS
    // ==========================================

    acceptNecessary(): void {
        this.cookieConsentService.acceptNecessary();
    }

}