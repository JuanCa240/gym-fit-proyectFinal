import { Exercise } from './exercise.model';

// Identificadores de las categorías.
export type RoutineCategory =
    'pecho-biceps' |
    'espalda-triceps' |
    'piernas';

// Representa una categoría de entrenamiento.
export interface Routine {

    id: RoutineCategory;
    name: string;
    exercises: Exercise[];

}