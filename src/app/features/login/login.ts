import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormGroup, FormControl, Validators} from '@angular/forms';
import {EMAIL_PATTERN, getPasswordRequirements,passwordValidator} from '../../core/validators/auth.validators';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [RouterLink, ReactiveFormsModule],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class Login {

    // Control de visibilidad de la contraseña.
    showPassword: boolean = false;

    // Mensaje temporal de validación.
    message: string = '';

    // Formulario reactivo de inicio de sesión.
    loginForm = new FormGroup({

        email: new FormControl('', [
            Validators.required,
            Validators.email,
            Validators.pattern(EMAIL_PATTERN)
        ]),

        password: new FormControl('', [
            Validators.required,
            passwordValidator
        ])

    });

    // Obtiene los requisitos de la contraseña.
    get passwordRequirements() {

        const password = this.loginForm.controls.password.value || '';

        return getPasswordRequirements(password);
    }

    // Alterna la visibilidad de la contraseña.
    togglePassword(): void {
        this.showPassword = !this.showPassword;
    }

    // Maneja el envío del formulario.
    onSubmit(): void {

        this.message = '';

        if (this.loginForm.invalid) {
            this.loginForm.markAllAsTouched();
            return;
        }

        this.message = 'Formulario validado correctamente.';
    }

}