import { Injectable, signal } from '@angular/core';
import {User,StoredUser,RegisterData,LoginData,AuthResult} from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    // Claves utilizadas en localStorage.
    private readonly USERS_KEY = 'tugym_users';
    private readonly SESSION_KEY = 'tugym_session';

    // Estado reactivo de la sesión actual. Si el valor cambia angular actualiza automaticamente los componentes consumidos
    private readonly currentUser = signal<User | null> (this.getStoredSession());

    // Permite consultar el usuario sin modificarlo directamente.
    readonly user = this.currentUser.asReadonly();


    // ==========================================
    // ALMACENAMIENTO DE USUARIOS
    // ==========================================

    // Obtiene los usuarios registrados.
    private getUsers(): StoredUser[] {

        const users = localStorage.getItem(this.USERS_KEY);
        return users ? JSON.parse(users) : [];

    }

    // Guarda el arreglo de usuarios.
    private saveUsers(users: StoredUser[]): void {
        localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    }


    // ==========================================
    // MANEJO DE SESIÓN
    // ==========================================

    // Recupera la sesión almacenada.
    private getStoredSession(): User | null {

        const session = localStorage.getItem(this.SESSION_KEY);

        return session ? JSON.parse(session) : null;

    }

    // Guarda y actualiza la sesión.
    private saveSession(user: User): void {

        localStorage.setItem(this.SESSION_KEY,JSON.stringify(user));
        this.currentUser.set(user);
    }

    // Comprueba si existe una sesión activa.
    isAuthenticated(): boolean {
        return this.currentUser() !== null;
    }


    // ==========================================
    // HASH PARA DEMOSTRACIÓN ACADÉMICA
    // ==========================================

    // Genera un hash SHA-256 de la contraseña ficticia.
    private async hashPassword(password: string): Promise<string> {

        const encoder = new TextEncoder();
        const data = encoder.encode(password);

        const hashBuffer = await crypto.subtle.digest('SHA-256',data);

        const hashArray = Array.from(new Uint8Array(hashBuffer));

        return hashArray
            .map(byte => byte.toString(16).padStart(2, '0')).join('');
    }


    // ==========================================
    // REGISTRO DE USUARIOS
    // ==========================================

    async register(data: RegisterData): Promise<AuthResult> {

        const email = data.email.trim().toLowerCase();

        const users = this.getUsers();

        // Verifica si el correo ya está registrado.
        const userExists = users.some(
            user => user.email === email
        );

        if (userExists) {

            return {
                success: false,
                message: 'El correo electrónico ya está registrado.'
            };

        }

        // Crea un nuevo usuario.
        const newUser: StoredUser = {

            id: crypto.randomUUID(),
            fullName: data.fullName.trim(),
            email: email,
            passwordHash: await this.hashPassword(data.password)

        };

        // Agrega el usuario al arreglo.
        users.push(newUser);

        // Actualiza localStorage.
        this.saveUsers(users);

        return {
            success: true,
            message: 'Cuenta creada correctamente.'
        };
    }


    // ==========================================
    // INICIO DE SESIÓN
    // ==========================================

    async login(data: LoginData): Promise<AuthResult> {

        const email = data.email.trim().toLowerCase();
        const users = this.getUsers();

        const passwordHash = await this.hashPassword(data.password);

        // Busca un usuario con las credenciales ingresadas.
        const storedUser = users.find(
            user =>
                user.email === email &&
                user.passwordHash === passwordHash
        );

        // Credenciales incorrectas.
        if (!storedUser) {

            return {
                success: false,
                message: 'Correo electrónico o contraseña incorrectos.'
            };

        }

        // Construye la sesión sin incluir el hash.
        const user: User = {

            id: storedUser.id,
            fullName: storedUser.fullName,
            email: storedUser.email

        };

        // Guarda la sesión.
        this.saveSession(user);

        return {
            success: true,
            message: 'Inicio de sesión exitoso.'
        };

    }


    // ==========================================
    // CIERRE DE SESIÓN
    // ==========================================

    logout(): void {

        // Elimina la sesión de localStorage.
        localStorage.removeItem(this.SESSION_KEY);

        // Actualiza el estado reactivo.
        this.currentUser.set(null);

    }

}