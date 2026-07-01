import axios from 'axios';

/**
 * Extrait un message d'erreur lisible à partir d'une erreur inconnue.
 * Gère en priorité le format d'erreur de NestJS
 * (`{ message: string | string[], error, statusCode }`).
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string | string[] }
      | undefined;

    if (data?.message) {
      return Array.isArray(data.message)
        ? data.message.join(' ')
        : data.message;
    }
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Une erreur inattendue est survenue.';
}
