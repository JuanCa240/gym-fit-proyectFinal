import { AbstractControl, ValidationErrors } from '@angular/forms';

// Longitud mínima del nombre completo.
export const FULL_NAME_MIN_LENGTH = 3;

// Permite letras, números y caracteres especiales, pero exige al menos una letra.
export const FULL_NAME_PATTERN = /^(?=.*\p{L}).+$/u;

// Longitud mínima de la contraseña.
export const PASSWORD_MIN_LENGTH = 8;

// Expresión regular para validar el correo electrónico.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[a-zA-Z]{2,}$/;

// Expresiones regulares para los requisitos de contraseña.
export const UPPERCASE_PATTERN = /[A-Z]/;
export const LOWERCASE_PATTERN = /[a-z]/;
export const NUMBER_PATTERN = /\d/;
export const SPECIAL_CHARACTER_PATTERN = /[^A-Za-z0-9\s]/;
export const NO_SPACES_PATTERN = /^\S+$/;

// Comprueba todos los requisitos de la contraseña.
export function getPasswordRequirements(password: string) {

    return [
        {
            label: `Mínimo ${PASSWORD_MIN_LENGTH} caracteres.`,
            valid: password.length >= PASSWORD_MIN_LENGTH
        },
        {
            label: 'Una letra mayúscula.',
            valid: UPPERCASE_PATTERN.test(password)
        },
        {
            label: 'Una letra minúscula.',
            valid: LOWERCASE_PATTERN.test(password)
        },
        {
            label: 'Un número.',
            valid: NUMBER_PATTERN.test(password)
        },
        {
            label: 'Un carácter especial.',
            valid: SPECIAL_CHARACTER_PATTERN.test(password)
        },
        {
            label: 'No contener espacios.',
            valid: NO_SPACES_PATTERN.test(password)
        }
    ];

}

// Validador personalizado de contraseña para Angular.
export function passwordValidator(
    control: AbstractControl
): ValidationErrors | null {

    const password: string = control.value || '';

    // Los campos vacíos serán manejados por Validators.required.
    if (!password) {
        return null;
    }

    // Comprueba que todos los requisitos sean válidos.
    const isValid = getPasswordRequirements(password) 
        .every(requirement => requirement.valid); // .every comprueba que todos los elementos cumplen su condicion

    return isValid ? null : { invalidPassword: true };
}