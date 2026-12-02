import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CalendarService } from '../../core/services/calendar.service';
import { RoutineService } from '../../core/services/routine.service';

import { ScheduledWorkout } from '../../core/models/calendar.model';
import { Routine } from '../../core/models/routine.model';

@Component({
    selector: 'app-calendar',
    standalone: true,
    imports: [FormsModule, RouterLink],
    templateUrl: './calendar.html',
    styleUrl: './calendar.css'
})
export class Calendar implements OnInit {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly calendarService = inject(CalendarService);
    private readonly routineService = inject(RoutineService);


    // ==========================================
    // ESTADO DEL CALENDARIO
    // ==========================================

    // Fecha actual del dispositivo.
    private readonly today = new Date();

    // Mes y año que se muestran actualmente.
    currentMonth = this.today.getMonth();
    currentYear = this.today.getFullYear();

    // Día seleccionado por el usuario.
    selectedDay = this.today.getDate();

    // Identificador de la rutina seleccionada.
    selectedRoutineId = '';

    // Entrenamientos programados.
    workouts: ScheduledWorkout[] = [];

    // Rutinas disponibles del usuario.
    routines: Routine[] = [];

    // Mensajes de retroalimentación.
    feedbackMessage = '';

    feedbackType: 'success' | 'error' = 'success';


    // ==========================================
    // CONFIGURACIÓN DEL CALENDARIO
    // ==========================================

    readonly months = [
        'Enero',
        'Febrero',
        'Marzo',
        'Abril',
        'Mayo',
        'Junio',
        'Julio',
        'Agosto',
        'Septiembre',
        'Octubre',
        'Noviembre',
        'Diciembre'
    ];

    readonly weekDays = [
        'Lun',
        'Mar',
        'Mié',
        'Jue',
        'Vie',
        'Sáb',
        'Dom'
    ];


    // ==========================================
    // INICIALIZACIÓN
    // ==========================================

    ngOnInit(): void {

        // Recupera los entrenamientos almacenados.
        this.workouts = this.calendarService.getWorkouts();

        // Recupera únicamente las rutinas con ejercicios.
        this.routines = (
            this.routineService.getRoutines() ?? []
        ).filter(
            routine => routine.exercises.length > 0
        );

        this.syncSelectedRoutine();
    }

    // ==========================================
    // CONSTRUCCIÓN DEL CALENDARIO
    // ==========================================

    // Obtiene el nombre del mes actual.
    get monthName(): string {
        return this.months[this.currentMonth];
    }

    // Genera los días que se mostrarán en el calendario.
    get calendarDays(): (number | null)[] {

        // Obtiene el primer día del mes.
        const firstDay = new Date(
            this.currentYear,
            this.currentMonth,
            1
        ).getDay();

        // Ajusta la semana para comenzar el lunes.
        const offset = (firstDay + 6) % 7;

        // Obtiene la cantidad de días del mes.
        const totalDays = new Date(
            this.currentYear,
            this.currentMonth + 1,
            0
        ).getDate();

        const days: (number | null)[] = [];

        // Agrega espacios vacíos antes del primer día.
        for (let i = 0; i < offset; i++) {
            days.push(null);
        }

        // Agrega los días correspondientes al mes.
        for (let day = 1; day <= totalDays; day++) {
            days.push(day);
        }

        // Completa la última semana.
        while (days.length % 7 !== 0) {
            days.push(null);
        }
        return days;
    }

    // ==========================================
    // NAVEGACIÓN ENTRE MESES
    // ==========================================

    previousMonth(): void {
        this.changeMonth(-1);
    }

    nextMonth(): void {
        this.changeMonth(1);
    }

    private changeMonth(direction: number): void {

        const date = new Date(
            this.currentYear,
            this.currentMonth + direction,
            1
        );
        this.currentMonth = date.getMonth();
        this.currentYear = date.getFullYear();
        this.selectedDay = 1;
        this.feedbackMessage = '';
        this.syncSelectedRoutine();
    }

    // Regresa al día actual.
    goToToday(): void {
        const now = new Date();
        this.currentMonth = now.getMonth();
        this.currentYear = now.getFullYear();
        this.selectedDay = now.getDate();
        this.feedbackMessage = '';
        this.syncSelectedRoutine();
    }

    // ==========================================
    // SELECCIÓN DE FECHAS
    // ==========================================

    selectDay(day: number): void {
        this.selectedDay = day;
        this.feedbackMessage = '';
        this.syncSelectedRoutine();
    }

    // Construye una fecha en formato YYYY-MM-DD.
    private formatDate(day: number): string {
        const month = String(this.currentMonth + 1).padStart(2, '0');

        const formattedDay = String(day).padStart(2, '0');
        return `${this.currentYear}-${month}-${formattedDay}`;
    }

    // Obtiene la fecha seleccionada.
    get selectedDate(): string {
        return this.formatDate(this.selectedDay);
    }

    // Comprueba si un día corresponde a la fecha actual.
    isToday(day: number): boolean {
        const now = new Date();
        return (
            day === now.getDate() &&
            this.currentMonth === now.getMonth() &&
            this.currentYear === now.getFullYear()
        );
    }

    // ==========================================
    // CONSULTAR ENTRENAMIENTOS
    // ==========================================

    getWorkout(day: number): ScheduledWorkout | null {
        const date = this.formatDate(day);
        return this.workouts.find(
            workout => workout.date === date
        ) ?? null;
    }

    // Obtiene el entrenamiento del día seleccionado.
    get selectedWorkout(): ScheduledWorkout | null {
        return this.getWorkout(this.selectedDay);
    }

    // Recupera el nombre de una rutina mediante su ID.
    getRoutineName(routineId: string): string {

        return this.routines.find(
            routine => routine.id === routineId
        )?.name ?? 'Rutina no disponible';
    }

    // Actualiza el selector según el día seleccionado.
    private syncSelectedRoutine(): void {
        const routineId = this.selectedWorkout?.routineId;
        const exists = this.routines.some(
            routine => routine.id === routineId
        );

        this.selectedRoutineId = exists
            ? routineId!
            : '';

    }
    // ==========================================
    // PROGRAMAR ENTRENAMIENTO
    // ==========================================

    scheduleWorkout(): void {
        // Comprueba que la rutina seleccionada exista.
        const isValidRoutine = this.routines.some(
            routine => routine.id === this.selectedRoutineId
        );

        if (!isValidRoutine) {
            this.feedbackType = 'error';
            this.feedbackMessage = 'Debes seleccionar una rutina válida.';
            return;
        }

        // Comprueba si estamos modificando un entrenamiento.
        const isUpdating = this.selectedWorkout !== null;
        const saved = this.calendarService.scheduleWorkout(
            this.selectedDate,
            this.selectedRoutineId
        );
        if (!saved) {
            this.feedbackType = 'error';
            this.feedbackMessage =
                'No fue posible guardar el entrenamiento.';

            return;
        }

        // Actualiza los entrenamientos del calendario.
        this.workouts = this.calendarService.getWorkouts();
        this.feedbackType = 'success';
        this.feedbackMessage = isUpdating
            ? 'Entrenamiento actualizado correctamente.'
            : 'Entrenamiento programado correctamente.';

    }

    // ==========================================
    // ELIMINAR ENTRENAMIENTO
    // ==========================================

    removeWorkout(): void {
        const workout = this.selectedWorkout;
        if (!workout) {
            return;
        }

        const removed = this.calendarService.removeWorkout(
            workout.id
        );

        if (!removed) {

            this.feedbackType = 'error';

            this.feedbackMessage =
                'No fue posible eliminar el entrenamiento.';
            return;
        }

        // Actualiza el calendario.
        this.workouts = this.calendarService.getWorkouts();
        this.selectedRoutineId = '';
        this.feedbackType = 'success';
        this.feedbackMessage = 'Entrenamiento eliminado correctamente.';
    }

}