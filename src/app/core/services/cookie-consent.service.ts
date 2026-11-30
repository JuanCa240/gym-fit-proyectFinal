import { Injectable, inject, signal, computed } from '@angular/core';
import { CookieService } from './cookie.service';
import {CookieConsent,COOKIE_KEYS,COOKIE_DURATION} from '../models/cookie-consent.model';

@Injectable({
    providedIn: 'root'
})
export class CookieConsentService {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly cookieService = inject(CookieService);


    // ==========================================
    // ESTADO DEL CONSENTIMIENTO
    // ==========================================

    // Recupera la decisión almacenada en el navegador.
    private readonly currentConsent = signal<CookieConsent | null>(
        this.getStoredConsent()
    );

    // Expone el consentimiento como signal de solo lectura.
    readonly consent = this.currentConsent.asReadonly();

    // Determina si el banner debe mostrarse.
    readonly showBanner = computed(() =>
        this.consent() === null
    );

    // Determina si las cookies opcionales están permitidas.
    readonly optionalCookiesAllowed = computed(() =>
        this.consent() === 'accepted'
    );

    // ==========================================
    // RECUPERAR CONSENTIMIENTO
    // ==========================================

    private getStoredConsent(): CookieConsent | null {

        const consent = this.cookieService.get(
            COOKIE_KEYS.CONSENT
        );

        // Comprueba que el valor almacenado sea válido.
        if (consent === 'accepted' ||consent === 'necessary') {
            return consent;
        }
        return null;

    }


    // ==========================================
    // GUARDAR CONSENTIMIENTO
    // ==========================================

    private saveConsent(consent: CookieConsent): void {

        // Guarda la decisión en una cookie.
        this.cookieService.set(
            COOKIE_KEYS.CONSENT,
            consent,
            COOKIE_DURATION.CONSENT
        );

        // Actualiza el signal.
        this.currentConsent.set(consent);

    }


    // ==========================================
    // ACEPTAR TODAS LAS COOKIES
    // ==========================================

    acceptAll(): void {

        this.saveConsent('accepted');

    }


    // ==========================================
    // ACEPTAR SOLO LAS NECESARIAS
    // ==========================================

    acceptNecessary(): void {

        // Elimina las cookies opcionales.
        this.cookieService.delete(COOKIE_KEYS.SELECTED_PLAN);

        // Guarda la decisión del usuario.
        this.saveConsent('necessary');

    }

    // ==========================================
    // RESTABLECER CONSENTIMIENTO
    // ==========================================

    resetConsent(): void {

        // Elimina la cookie de consentimiento.
        this.cookieService.delete(COOKIE_KEYS.CONSENT);

        // Elimina las cookies opcionales.
        this.cookieService.delete(COOKIE_KEYS.SELECTED_PLAN);

        // Restablece el estado del consentimiento.
        this.currentConsent.set(null);

    }
}