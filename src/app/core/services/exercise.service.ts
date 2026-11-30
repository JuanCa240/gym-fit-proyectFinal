import { Injectable, inject } from '@angular/core';
import {
    HttpClient,
    HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { ExerciseResponse } from '../models/exercise.model';

@Injectable({
    providedIn: 'root'
})
export class ExerciseService {

    private readonly http = inject(HttpClient);

    private readonly API_URL =
        'https://oss.exercisedb.dev/api/v1/exercises';


    // Consulta una cantidad determinada de ejercicios.
    getExercises(
        limit: number = 25
    ): Observable<ExerciseResponse> {

        const params = new HttpParams()
            .set('limit', limit.toString());

        return this.http.get<ExerciseResponse>(
            this.API_URL,
            { params }
        );

    }

}