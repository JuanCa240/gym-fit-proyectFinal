import { Component, inject, DestroyRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {ReactiveFormsModule,FormGroup,FormControl,Validators,AbstractControl,ValidationErrors} from '@angular/forms';
import {EMAIL_PATTERN,FULL_NAME_MIN_LENGTH,FULL_NAME_PATTERN,getPasswordRequirements,passwordValidator} from '../../core/validators/auth.validators';
import { AuthService } from '../../core/services/auth.service';
import { FormDraftService } from '../../core/services/form-draft.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';


@Component({
    selector: 'app-register',
    standalone: true,
    imports: [RouterLink, ReactiveFormsModule],
    templateUrl: './register.html',
    styleUrl: './register.css'
})
export class Register {

     // Inyección de dependencias.
    private readonly authService = inject(AuthService);
    private readonly router = inject(Router);
    private readonly formDraftService = inject(FormDraftService);
    private readonly destroyRef = inject(DestroyRef);

    // Control de visibilidad de las contraseñas.
    showPassword: boolean = false;
    showConfirmPassword: boolean = false;

    // Estado del formulario
    message: string = '';
    isSuccess: boolean = false;
    isLoading: boolean = false;

    // Formulario reactivo de registro.
    registerForm = new FormGroup({

        // Nombre completo.
        fullName: new FormControl('', [
            Validators.required,
            Validators.minLength(FULL_NAME_MIN_LENGTH),
            Validators.pattern(FULL_NAME_PATTERN)
        ]),

        // Correo electrónico.
        email: new FormControl('', [
            Validators.required,
            Validators.email,
            Validators.pattern(EMAIL_PATTERN)
        ]),

        // Contraseña.
        password: new FormControl('', [
            Validators.required,
            passwordValidator
        ]),

        // Confirmación de contraseña.
        confirmPassword: new FormControl('', [
            Validators.required
        ]),

        // Aceptación de términos y condiciones.
        acceptTerms: new FormControl(false, [
            Validators.requiredTrue
        ])

    }, {
        validators: this.passwordMatchValidator
    });

    constructor() {

    // Recupera el borrador almacenado.
    const draft = this.formDraftService.getDraft('register');

    if (draft) {

        this.registerForm.patchValue({

            fullName: draft.fullName || '',
            email: draft.email

        }, {
            emitEvent: false
        });

    }

    // Guarda los cambios del nombre completo.
        this.registerForm.controls.fullName.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {

                this.saveFormDraft();

            });

        // Guarda los cambios del correo electrónico.
        this.registerForm.controls.email.valueChanges
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(() => {

                this.saveFormDraft();

            });

    }

    // ==========================================
    // PERSISTENCIA DEL FORMULARIO
    // ==========================================

    private saveFormDraft(): void {

        const fullName =
            this.registerForm.controls.fullName.value || '';

        const email =
            this.registerForm.controls.email.value || '';

        this.formDraftService.saveDraft('register', {

            fullName,
            email

        });

    }

    // Obtiene los requisitos dinámicos de la contraseña.
    get passwordRequirements() {

        const password = this.registerForm.controls.password.value || '';

        return getPasswordRequirements(password);
    }

    // Comprueba que ambas contraseñas coincidan.
    passwordMatchValidator(
        control: AbstractControl
    ): ValidationErrors | null {

        const password = control.get('password')?.value;
        const confirmPassword = control.get('confirmPassword')?.value;

        return password === confirmPassword ? null: { passwordMismatch: true };
    }

    // Alterna la visibilidad de la contraseña.
    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    // Mostrar u ocultar confirmación.
    toggleConfirmPassword(): void {
        this.showConfirmPassword = !this.showConfirmPassword;
    }

    // Maneja el envío del formulario.
    async onSubmit(): Promise<void> {

         // Evita envíos simultáneos.
        if (this.isLoading || this.isSuccess) {
            return;
        }

        // Reinicia los mensajes.
        this.message = '';
        this.isSuccess = false;

        // Comprueba que el formulario sea válido.
        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        this.isLoading = true;

        try {

            // Obtiene los datos del formulario.
            const { fullName, email, password } = this.registerForm.getRawValue();

            // Registra el usuario mediante AuthService.
            const result = await this.authService.register({

                fullName: fullName || '',
                email: email || '',
                password: password || ''

            });

            // Actualiza el estado del registro.
            this.message = result.message;
            this.isSuccess = result.success;

            // Si el registro fue exitoso.
            if (result.success) {

                // Elimina el borrador almacenado.
                this.formDraftService.clearDraft('register');

                // Reinicia el formulario sin emitir cambios.
                this.registerForm.reset({
                    fullName: '',
                    email: '',
                    password: '',
                    confirmPassword: '',
                    acceptTerms: false
                }, {
                    emitEvent: false
                });

                this.showPassword = false;
                this.showConfirmPassword = false;

                // Redirige al Login después de 2 segundos.
                setTimeout(() => {

                    this.router.navigate(['/login']);

                }, 2000);
            }

        } catch {

            // Maneja errores inesperados.
            this.message = 'No fue posible completar el registro.';
            this.isSuccess = false;

        } finally {

            // Finaliza el estado de carga.
            this.isLoading = false;
        }
    }
}