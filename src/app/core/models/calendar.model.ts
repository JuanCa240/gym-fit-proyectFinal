// Representa un entrenamiento programado en el calendario.
export interface ScheduledWorkout {

    // Identificador único del entrenamiento.
    id: string;

    // Fecha del entrenamiento en formato YYYY-MM-DD.
    date: string;

    // Identificador de la rutina seleccionada.
    routineId: string;

}