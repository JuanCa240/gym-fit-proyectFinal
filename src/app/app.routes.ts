import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { membershipGuard } from './core/guards/membership.guard';

export const routes: Routes = [

    // Página principal.
    {
        path: '',
        loadComponent: () =>
            import('./features/home/home')
                .then(m => m.Home)
    },

    // Inicio de sesión.
    {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () =>
            import('./features/login/login')
                .then(m => m.Login)
    },

    // Registro de usuarios.
    {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () =>
            import('./features/register/register')
                .then(m => m.Register)
    },

    // Perfil del usuario autenticado.
    {
        path: 'profile',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./features/profile/profile')
                .then(m => m.Profile)
    },

    // Personalizador de rutinas - Plan Básico o superior.
    {
        path: 'rutinas',
        canActivate: [authGuard, membershipGuard],

        data: {
            requiredPlan: 'basico'
        },

        loadComponent: () =>
            import('./features/routines/routines')
                .then(m => m.Routines)
    },

    // Calendario de entrenamiento - Plan Pro o superior.
    {
        path: 'calendario',
        canActivate: [authGuard, membershipGuard],

        data: {
            requiredPlan: 'pro'
        },

        loadComponent: () =>
            import('./features/calendar/calendar')
                .then(m => m.Calendar)
    },

];