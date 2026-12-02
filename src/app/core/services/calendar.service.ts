import { Injectable, inject } from '@angular/core';

import { AuthService } from './auth.service';
import { ScheduledWorkout } from '../models/calendar.model';

@Injectable({
    providedIn: 'root'
})
export class CalendarService {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly authService = inject(AuthService);
    private readonly STORAGE_PREFIX = 'tugym_calendar_';


    // ==========================================
    // IDENTIFICAR AL USUARIO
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
    // RECUPERAR ENTRENAMIENTOS
    // ==========================================

    getWorkouts(): ScheduledWorkout[] {
        const key = this.getStorageKey();
        if (!key) {
            return [];
        }

        try {

            const storedWorkouts = localStorage.getItem(key);

            if (!storedWorkouts) {
                return [];
            }

            const workouts = JSON.parse(storedWorkouts);

            return Array.isArray(workouts) ? workouts : [];

        } catch {
            return [];
        }
    }


    // ==========================================
    // GUARDAR ENTRENAMIENTOS
    // ==========================================

    private saveWorkouts(
        workouts: ScheduledWorkout[]
    ): boolean {

        const key = this.getStorageKey();

        if (!key) {
            return false;
        }

        try {
            localStorage.setItem(
                key,
                JSON.stringify(workouts)
            );

            return true;
        } catch {
            return false;
        }
    }

    // ==========================================
    // PROGRAMAR O MODIFICAR ENTRENAMIENTO
    // ==========================================

    scheduleWorkout(date: string, routineId: string): boolean {

        const workouts = this.getWorkouts();

        // Busca si ya existe un entrenamiento en esa fecha.
        const existingIndex = workouts.findIndex(
            workout => workout.date === date
        );

        if (existingIndex !== -1) {

            // Actualiza la rutina del entrenamiento existente.
            workouts[existingIndex] = {
                ...workouts[existingIndex],
                routineId
            };

        } else {

            // Crea un nuevo entrenamiento.
            const newWorkout: ScheduledWorkout = {

                id: crypto.randomUUID(),
                date,
                routineId

            };

            workouts.push(newWorkout);
        }
        return this.saveWorkouts(workouts);
    }


    // ==========================================
    // ELIMINAR ENTRENAMIENTO
    // ==========================================

    removeWorkout(workoutId: string): boolean {
        const workouts = this.getWorkouts().filter(
            workout => workout.id !== workoutId
        );
        return this.saveWorkouts(workouts);
    }

    // ==========================================
    // CONSULTAR ENTRENAMIENTO POR FECHA
    // ==========================================

    getWorkoutByDate(date: string): ScheduledWorkout | null {
        return this.getWorkouts().find(
            workout => workout.date === date
        ) ?? null;
    }
}