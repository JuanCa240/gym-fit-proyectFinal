import { Injectable, inject } from '@angular/core';
import { Coordinates } from '../models/location.model';
import { AuthService } from './auth.service';
import { StoredLocation } from '../models/location.model';

@Injectable({
    providedIn: 'root'
})
export class GeolocationService {

    private readonly authService = inject(AuthService);
    private readonly STORAGE_PREFIX = 'tugym_location_';

    // ==========================================
    // COMPROBAR DISPONIBILIDAD
    // ==========================================

    // Comprueba si el navegador soporta geolocalización.
    isSupported(): boolean {
        return typeof navigator !== 'undefined' && 'geolocation' in navigator;

    }


    // ==========================================
    // OBTENER UBICACIÓN DEL USUARIO
    // ==========================================

    getCurrentPosition(): Promise<Coordinates> {

        return new Promise((resolve, reject) => {

            // Comprueba si el navegador soporta
            // la API de geolocalización.
            if (!this.isSupported()) {

                reject(
                    new Error(
                        'Tu navegador no soporta la geolocalización.'
                    )
                );

                return;

            }

            // Solicita la ubicación al navegador.
            navigator.geolocation.getCurrentPosition(

                // Ubicación obtenida correctamente.
                position => {

                    resolve({

                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude

                    });

                },

                // Manejo de errores.
                error => {

                    reject(
                        new Error(this.getErrorMessage(error))
                    );

                },

                // Configuración de la solicitud.
                {
                    enableHighAccuracy: false,
                    timeout: 15000,
                    maximumAge: 60000
                }

            );

        });

    }


    // ==========================================
    // MANEJO DE ERRORES
    // ==========================================

    private getErrorMessage(
        error: GeolocationPositionError
    ): string {

        switch (error.code) {

            case 1:
                return 'Has denegado el permiso de ubicación.';

            case 2:
                return 'No fue posible obtener tu ubicación.';

            case 3:
                return 'Se agotó el tiempo para obtener tu ubicación.';

            default:
                return 'Ocurrió un error al obtener tu ubicación.';

        }

    }

    // ==========================================
    // CALCULAR DISTANCIA ENTRE DOS UBICACIONES
    // ==========================================

    // Convierte grados a radianes.
    private toRadians(degrees: number): number {

        return degrees * Math.PI / 180;

    }

    // Calcula la distancia aproximada en kilómetros
    // utilizando la fórmula de Haversine.

        calculateDistance(
        origin: Coordinates,
        destination: Coordinates
    ): number {

        // Radio promedio de la Tierra en kilómetros.
        const earthRadius = 6371;

        // Diferencia entre las latitudes.
        const deltaLatitude = this.toRadians(
            destination.latitude - origin.latitude
        );

        // Diferencia entre las longitudes.
        const deltaLongitude = this.toRadians(
            destination.longitude - origin.longitude
        );

        // Convierte las latitudes a radianes.
        const latitude1 = this.toRadians(origin.latitude);
        const latitude2 = this.toRadians(destination.latitude);

        // Fórmula de Haversine.
        const a =
            Math.sin(deltaLatitude / 2) ** 2 +
            Math.cos(latitude1) *
            Math.cos(latitude2) *
            Math.sin(deltaLongitude / 2) ** 2;

        const c = 2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(Math.max(0, 1 - a))
        );

        // Retorna la distancia en kilómetros.
        return earthRadius * c;

    }

    // ==========================================
// ALMACENAMIENTO LOCAL
// ==========================================

// Obtiene la clave correspondiente al usuario.
private getStorageKey(): string | null {

    const user = this.authService.user();

    if (!user) {
        return null;
    }

    return `${this.STORAGE_PREFIX}${user.id}`;

}


// Guarda el último resultado de geolocalización.
saveLocation(location: StoredLocation): boolean {

    const key = this.getStorageKey();

    if (!key) {
        return false;
    }

    try {

        localStorage.setItem(
            key,
            JSON.stringify(location)
        );

        return true;

    } catch {

        return false;
    }
}

    // Recupera el último resultado almacenado.
    getStoredLocation(): StoredLocation | null {

        const key = this.getStorageKey();

        if (!key) {
            return null;
        }

        try {

            const storedLocation = localStorage.getItem(key);

            if (!storedLocation) {
                return null;
            }

            return JSON.parse(storedLocation) as StoredLocation;

        } catch {

            return null;

        }

    }


    // Elimina el resultado almacenado.
    deleteStoredLocation(): void {

        const key = this.getStorageKey();

        if (key) {

            localStorage.removeItem(key);

        }

    }

}