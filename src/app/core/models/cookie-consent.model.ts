// Posibles decisiones del usuario sobre las cookies.
export type CookieConsent = 'accepted' | 'necessary';

// Nombres de las cookies utilizadas en TuGym.
export const COOKIE_KEYS = {
    CONSENT: 'tugym_cookie_consent',
    SELECTED_PLAN: 'tugym_selected_plan'
} as const;

// Duración de las cookies expresada en días.
export const COOKIE_DURATION = {
    CONSENT: 365,
    SELECTED_PLAN: 30
} as const;