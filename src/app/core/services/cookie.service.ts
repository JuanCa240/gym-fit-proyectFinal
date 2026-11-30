import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class CookieService {

    // ==========================================
    // CREAR O ACTUALIZAR UNA COOKIE
    // ==========================================

    set(name: string, value: string, days: number = 30): void {

        // Calcula la fecha de expiración.
        const expirationDate = new Date();

        expirationDate.setTime(
            expirationDate.getTime() +
            days * 24 * 60 * 60 * 1000
        );

        // Convierte la fecha al formato UTC.
        const expires = expirationDate.toUTCString();

        // Utiliza Secure cuando la página funciona bajo HTTPS.
        const secure = window.location.protocol === 'https:'
            ? '; Secure'
            : '';

        // Crea o actualiza la cookie.
        document.cookie =
            `${encodeURIComponent(name)}=${encodeURIComponent(value)}` +
            `; expires=${expires}` +
            `; path=/` +
            `; SameSite=Lax` +
            secure;
    }


    // ==========================================
    // LEER UNA COOKIE
    // ==========================================

    get(name: string): string | null {

        // Codifica el nombre de la cookie.
        const cookieName = encodeURIComponent(name) + '=';

        // Convierte las cookies en un arreglo.
        const cookies = document.cookie.split(';');

        // Recorre todas las cookies disponibles.
        for (const cookie of cookies) {

            // Elimina espacios innecesarios.
            const currentCookie = cookie.trim();

            // Comprueba si corresponde a la cookie buscada.
            if (currentCookie.startsWith(cookieName)) {

                // Obtiene y decodifica su valor.
                return decodeURIComponent(
                    currentCookie.substring(cookieName.length)
                );

            }

        }

        // Retorna null si la cookie no existe.
        return null;

    }


    // ==========================================
    // VERIFICAR SI EXISTE UNA COOKIE
    // ==========================================

    exists(name: string): boolean {

        return this.get(name) !== null;

    }


    // ==========================================
    // ELIMINAR UNA COOKIE
    // ==========================================

    delete(name: string): void {

        // Establece una fecha de expiración pasada.
        this.set(name, '', -1);

    }

}