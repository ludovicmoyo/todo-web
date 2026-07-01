import { apiClient } from './client';
import type {
  CreateTaskDto,
  Task,
  TaskFilters,
  UpdateTaskDto,
} from '../types/task';

/**
 * Fonctions d'accès aux endpoints `/tasks` de l'API NestJS.
 * Chaque fonction renvoie directement les données (`response.data`).
 */

/** `GET /tasks?status=&search=` — liste filtrable des tâches. */
export async function getTasks(filters: TaskFilters = {}): Promise<Task[]> {
  const { data } = await apiClient.get<Task[]>('/tasks', {
    // Axios ignore les valeurs `undefined` : seuls les filtres renseignés sont envoyés.
    params: {
      status: filters.status,
      search: filters.search || undefined,
    },
  });
  return data;
}

/** `GET /tasks/:id` — une tâche par identifiant. */
export async function getTask(id: string): Promise<Task> {
  const { data } = await apiClient.get<Task>(`/tasks/${id}`);
  return data;
}

/** `POST /tasks` — création d'une tâche. */
export async function createTask(payload: CreateTaskDto): Promise<Task> {
  const { data } = await apiClient.post<Task>('/tasks', payload);
  return data;
}

/** `PATCH /tasks/:id` — mise à jour partielle d'une tâche. */
export async function updateTask(
  id: string,
  payload: UpdateTaskDto,
): Promise<Task> {
  const { data } = await apiClient.patch<Task>(`/tasks/${id}`, payload);
  return data;
}

/** `DELETE /tasks/:id` — suppression (204 sans corps). */
export async function deleteTask(id: string): Promise<void> {
  await apiClient.delete(`/tasks/${id}`);
}
