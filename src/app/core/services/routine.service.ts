import { Injectable, inject } from '@angular/core';

import { AuthService } from './auth.service';
import { Routine } from '../models/routine.model';

@Injectable({
    providedIn: 'root'
})
export class RoutineService {

    private readonly authService = inject(AuthService);

    private readonly STORAGE_PREFIX = 'tugym_routines_';


    // ==========================================
    // IDENTIFICACIÓN DEL USUARIO
    // ==========================================

    // Genera una clave de almacenamiento por usuario.
    private getStorageKey(): string | null {

        const user = this.authService.user();

        if (!user) {

            return null;

        }

        return `${this.STORAGE_PREFIX}${user.id}`;

    }


    // ==========================================
    // GUARDAR RUTINAS
    // ==========================================

    saveRoutines(routines: Routine[]): boolean {

        const key = this.getStorageKey();

        if (!key) {

            return false;

        }

        try {

            localStorage.setItem(
                key,
                JSON.stringify(routines)
            );

            return true;

        } catch {

            return false;

        }

    }


    // ==========================================
    // RECUPERAR RUTINAS
    // ==========================================

    getRoutines(): Routine[] | null {

        const key = this.getStorageKey();

        if (!key) {

            return null;

        }

        try {

            const storedRoutines =
                localStorage.getItem(key);

            if (!storedRoutines) {

                return null;

            }

            const routines = JSON.parse(storedRoutines);

            return Array.isArray(routines)
                ? routines as Routine[]
                : null;

        } catch {

            return null;

        }

    }

}