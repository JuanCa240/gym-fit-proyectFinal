// representar al usuario almacenado y otra para representar el resultado de una operación de autenticación.

// Representa la información básica de un usuario.
export interface User {

    id: string;
    fullName: string;
    email: string;

}

// Información necesaria para registrar un usuario.
export interface RegisterData {

    fullName: string;
    email: string;
    password: string;

}

// Información necesaria para iniciar sesión.
export interface LoginData {

    email: string;
    password: string;

}

// Usuario almacenado para la simulación académica.
// hereda todas las propiedades de la interfaz User y agrega una propiedad adicional.
export interface StoredUser extends User {

    passwordHash: string; // propiedad adicional

}

// Resultado de una operación de autenticación.
export interface AuthResult {

    success: boolean;
    message: string;

}