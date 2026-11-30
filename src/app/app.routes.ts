import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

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
    }

];