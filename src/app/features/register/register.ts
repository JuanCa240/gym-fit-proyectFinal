import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {ReactiveFormsModule,FormGroup,FormControl,Validators,AbstractControl,ValidationErrors} from '@angular/forms';
import {EMAIL_PATTERN,getPasswordRequirements,passwordValidator} from '../../core/validators/auth.validators';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [RouterLink, ReactiveFormsModule],
    templateUrl: './register.html',
    styleUrl: './register.css'
})
export class Register {

    // Control de visibilidad de las contraseñas.
    showPassword: boolean = false;
    showConfirmPassword: boolean = false;

    // Mensaje temporal de validación.
    message: string = '';

    // Formulario reactivo de registro.
    registerForm = new FormGroup({

        // Nombre completo.
        fullName: new FormControl('', [
            Validators.required,
            Validators.minLength(3),
            Validators.pattern(/^[\p{L}]+(?:[ '\-][\p{L}]+)*$/u)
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

    // Alterna la visibilidad de la confirmación.
    toggleConfirmPassword(): void {
        this.showConfirmPassword = !this.showConfirmPassword;
    }

    // Maneja el envío del formulario.
    onSubmit(): void {

        this.message = '';

        if (this.registerForm.invalid) {
            this.registerForm.markAllAsTouched();
            return;
        }

        this.message = 'Formulario de registro validado correctamente.';
    }

}