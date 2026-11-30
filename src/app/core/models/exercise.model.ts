// Representa un ejercicio devuelto por ExerciseDB.
export interface Exercise {

    exerciseId: string;
    name: string;
    gifUrl: string;

    bodyParts: string[];
    equipments: string[];

    targetMuscles: string[];
    secondaryMuscles: string[];

    instructions: string[];

}


// ==========================================
// INFORMACIÓN DE PAGINACIÓN
// ==========================================

export interface ExerciseMeta {

    total: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    nextCursor?: string | null;

}


// ==========================================
// RESPUESTA COMPLETA DE LA API
// ==========================================

export interface ExerciseResponse {

    meta: ExerciseMeta;
    data: Exercise[];

}