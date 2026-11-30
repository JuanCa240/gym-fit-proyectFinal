import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {DragDropModule,CdkDragDrop,moveItemInArray,transferArrayItem} from '@angular/cdk/drag-drop';
import { RoutineService } from '../../core/services/routine.service';
import { ExerciseService } from '../../core/services/exercise.service';
import { Exercise } from '../../core/models/exercise.model';
import { Routine } from '../../core/models/routine.model';

@Component({
    selector: 'app-routines',
    standalone: true,
    imports: [
        FormsModule,
        DragDropModule
    ],
    templateUrl: './routines.html',
    styleUrl: './routines.css'
})
export class Routines implements OnInit {

    private readonly exerciseService = inject(ExerciseService);
    private readonly routineService = inject(RoutineService);

    saveStatus: 'idle' | 'saved' | 'error' = 'idle';

    // Ejercicios recuperados desde la API.
    exercises: Exercise[] = [];

    loading = true;
    errorMessage = '';

    // Estados de búsqueda y filtrado.
    searchTerm = '';
    selectedMuscle = 'all';

    // Categorías disponibles para organizar ejercicios.
    routines: Routine[] = [

        {
            id: 'pecho-biceps',
            name: 'Pecho y bíceps',
            exercises: []
        },

        {
            id: 'espalda-triceps',
            name: 'Espalda y tríceps',
            exercises: []
        },

        {
            id: 'piernas',
            name: 'Piernas',
            exercises: []
        }

    ];


    // ==========================================
    // CICLO DE VIDA
    // ==========================================

    ngOnInit(): void {

        // Recupera las rutinas del usuario autenticado.
        const storedRoutines =
            this.routineService.getRoutines();

        if (storedRoutines) {

            this.routines = storedRoutines;

        }

        // Carga la biblioteca desde ExerciseDB.
        this.loadExercises();

    }

    // ==========================================
    // PERSISTENCIA DE RUTINAS
    // ==========================================

    private saveRoutines(): void {

        const saved =
            this.routineService.saveRoutines(this.routines);

        this.saveStatus = saved ? 'saved' : 'error';

    }


    // ==========================================
    // CONSUMO DE LA API
    // ==========================================

    loadExercises(): void {

        this.loading = true;
        this.errorMessage = '';

        this.exerciseService.getExercises().subscribe({

            next: (response) => {

                this.exercises = response.data;
                this.loading = false;

            },

            error: () => {

                this.errorMessage =
                    'No fue posible cargar los ejercicios.';

                this.loading = false;

            }
        });
    }


    // ==========================================
    // FILTROS
    // ==========================================

    // Obtiene los grupos musculares sin duplicados.
    get muscleGroups(): string[] {

        return [
            ...new Set(
                this.exercises.flatMap(
                    exercise => exercise.bodyParts
                )
            )
        ].sort();

    }

    // Filtra los ejercicios por nombre y zona corporal.
    get filteredExercises(): Exercise[] {

        const search = this.searchTerm.trim().toLowerCase();

        return this.exercises.filter(exercise => {

            const matchesSearch =
                exercise.name.toLowerCase().includes(search);

            const matchesMuscle =
                this.selectedMuscle === 'all' ||
                exercise.bodyParts.includes(this.selectedMuscle);

            return matchesSearch && matchesMuscle;

        });

    }


    // ==========================================
    // ANGULAR CDK - DRAG AND DROP
    // ==========================================

    // Identificadores de los contenedores de rutinas.
    get routineIds(): string[] {

        return this.routines.map(routine => routine.id);

    }

    // Gestiona el movimiento de ejercicios.
    drop(event: CdkDragDrop<Exercise[]>): void {

        // Ignora ejercicios soltados fuera del contenedor.
        if (!event.isPointerOverContainer) {

            return;

        }

        // Reorganiza ejercicios dentro de una misma rutina.
        if (event.previousContainer === event.container) {

            moveItemInArray(
                event.container.data,
                event.previousIndex,
                event.currentIndex
            );

            this.saveRoutines();

            return;

        }

        const exercise: Exercise = event.item.data;

        // Evita ejercicios duplicados.
        const alreadyExists = event.container.data.some(
            item => item.exerciseId === exercise.exerciseId
        );

        if (alreadyExists) {

            return;

        }

        // Copia desde la biblioteca.
        if (event.previousContainer.id === 'library') {

            event.container.data.splice(
                event.currentIndex,
                0,
                exercise
            );

        } else {

            // Mueve entre categorías.
            transferArrayItem(
                event.previousContainer.data,
                event.container.data,
                event.previousIndex,
                event.currentIndex
            );

        }

        // Guarda automáticamente los cambios.
        this.saveRoutines();

    }


    // ==========================================
    // ALTERNATIVA AL DRAG AND DROP
    // ==========================================

    addExercise(exercise: Exercise, routine: Routine): void {

        const alreadyExists = routine.exercises.some(
            item => item.exerciseId === exercise.exerciseId
        );

        if (!alreadyExists) {

            routine.exercises.push(exercise);

            this.saveRoutines();

        }

    }

    // Elimina un ejercicio de una categoría.
    removeExercise(routine: Routine, index: number): void {

        routine.exercises.splice(index, 1);

        this.saveRoutines();

    }

    // Reorganización mediante botones.
    moveExercise(routine: Routine,index: number,direction: number): void {

        const newIndex = index + direction;

        if (
            newIndex >= 0 &&
            newIndex < routine.exercises.length
        ) {

            moveItemInArray(
                routine.exercises,
                index,
                newIndex
            );

            this.saveRoutines();

        }

}


    // ==========================================
    // MANEJO DE IMÁGENES
    // ==========================================

    handleImageError(event: Event): void {

        const image = event.target as HTMLImageElement;

        const fallback = 'images/exercises/placeholder.svg';

        if (!image.src.endsWith(fallback)) {

            image.src = fallback;

        }

    }

}