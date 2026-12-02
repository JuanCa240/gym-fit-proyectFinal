import { Injectable } from '@angular/core';

// Formularios compatibles con el servicio.
type FormType = 'login' | 'register';

// Datos permitidos para almacenar temporalmente.
interface FormDraft {
    email: string;
    fullName?: string;
}

@Injectable({
    providedIn: 'root'
})
export class FormDraftService {

    private readonly STORAGE_PREFIX = 'tugym_draft_';


    // ==========================================
    // CLAVE DE ALMACENAMIENTO
    // ==========================================

    private getStorageKey(form: FormType): string {

        return `${this.STORAGE_PREFIX}${form}`;

    }


    // ==========================================
    // GUARDAR BORRADOR
    // ==========================================

    saveDraft(form: FormType, draft: FormDraft): void {

        try {

            // Almacena únicamente los campos permitidos.
            const safeDraft: FormDraft = {
                email: draft.email
            };

            if (form === 'register') {

                safeDraft.fullName = draft.fullName || '';

            }

            // Si no hay información, elimina el borrador.
            if (!safeDraft.email && !safeDraft.fullName) {

                this.clearDraft(form);
                return;

            }

            sessionStorage.setItem(
                this.getStorageKey(form),
                JSON.stringify(safeDraft)
            );

        } catch {

            // El formulario continúa funcionando aunque
            // el almacenamiento no esté disponible.

        }

    }


    // ==========================================
    // RECUPERAR BORRADOR
    // ==========================================

    getDraft(form: FormType): FormDraft | null {

        try {

            const storedDraft = sessionStorage.getItem(
                this.getStorageKey(form)
            );

            if (!storedDraft) {

                return null;

            }

            const draft = JSON.parse(storedDraft);

            if (!draft || typeof draft.email !== 'string') {

                return null;

            }

            return {
                email: draft.email,
                fullName: typeof draft.fullName === 'string'
                    ? draft.fullName
                    : ''
            };

        } catch {

            return null;

        }

    }


    // ==========================================
    // ELIMINAR BORRADOR
    // ==========================================

    clearDraft(form: FormType): void {

        try {

            sessionStorage.removeItem(
                this.getStorageKey(form)
            );

        } catch {

            // Evita interrumpir el flujo del formulario.

        }

    }

}