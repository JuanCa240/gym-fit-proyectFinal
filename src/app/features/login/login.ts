import { Component, DestroyRef, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators} from '@angular/forms';
import {EMAIL_PATTERN} from '../../core/validators/auth.validators';
import { AuthService } from '../../core/services/auth.service';
import { FormDraftService } from '../../core/services/form-draft.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [RouterLink, ReactiveFormsModule],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class Login {

    // ==========================================
    // INYECCIÓN DE DEPENDENCIAS
    // ==========================================

    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);
    private readonly formDraftService = inject(FormDraftService);

    // Indica si el componente ha sido destruido.
    private isDestroyed: boolean = false;

    constructor() {
        // Detecta cuando el usuario abandona el componente.
        this.destroyRef.onDestroy(() => {

            this.isDestroyed = true;

        });

        // Recupera el borrador almacenado.
        const draft = this.formDraftService.getDraft('login');

        if (draft) {

            this.loginForm.patchValue({

                email: draft.email

            }, {
                emitEvent: false
            });

        }

        // Guarda automáticamente los cambios del correo.
        this.loginForm.controls.email.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(email => {

                this.formDraftService.saveDraft('login', {

                    email: email || ''

                });

            });
    }

    // ==========================================
    // ESTADO DEL FORMULARIO
    // ==========================================

    showPassword: boolean = false;

    message: string = '';
    isSuccess: boolean = false;
    isLoading: boolean = false;

    // Formulario reactivo de inicio de sesión.
    loginForm = new FormGroup({

        email: new FormControl('', [
            Validators.required,
            Validators.email,
            Validators.pattern(EMAIL_PATTERN)
        ]),

        password: new FormControl('', [Validators.required])

    });

    // Mostrar u ocultar la contraseña.
    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    // ==========================================
    // EL LOGIN 
    // ==========================================
    async onSubmit(): Promise<void> {

        // Evita múltiples envíos simultáneos.
        if (this.isLoading || this.isSuccess) {
            return;
        }

        // Reinicia los mensajes.
        this.message = '';
        this.isSuccess = false;

        // Verifica que el formulario sea válido.
        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.isLoading = true;


        try {

            // Obtiene los datos del formulario.
            const { email, password } =
                this.loginForm.getRawValue();

            // Verifica las credenciales mediante AuthService.
            const result = await this.authService.login({

                email: email || '',
                password: password || ''

            });

            // Evita actualizar un componente destruido.
            if (this.isDestroyed) {
                return;
            }

            // Actualiza el resultado de la operación.
            this.message = result.message;
            this.isSuccess = result.success;

            // Inicio de sesión exitoso.
           if (result.success) {

                // Elimina el borrador almacenado.
                this.formDraftService.clearDraft('login');

                // Limpia el formulario sin volver a guardar el borrador.
                this.loginForm.reset({}, {
                    emitEvent: false
                });

                // Oculta nuevamente la contraseña.
                this.showPassword = false;

                // Redirige hacia Inicio después de 2 segundos.
                const redirectTimer = setTimeout(() => {

                    this.router.navigate(['/']);

                }, 2000);

                // Cancela el temporizador si el usuario
                // abandona el componente antes de tiempo.
                this.destroyRef.onDestroy(() => {

                    clearTimeout(redirectTimer);

                });

            }

        } catch {

             if (!this.isDestroyed) {
                this.message = 'No fue posible iniciar sesión.';
                this.isSuccess = false;

            }

        } finally {

            if (!this.isDestroyed) {

                this.isLoading = false; // Finaliza el estado de carga

            }
        }
    }
}