/**
 * Modèle de données et DTOs de l'API To-Do.
 *
 * NOTE : le tsconfig du projet active `erasableSyntaxOnly`, qui interdit les
 * `enum` TypeScript classiques. On reproduit donc le comportement d'un enum via
 * un objet `const` figé + un type dérivé portant le même nom. On peut ainsi
 * écrire aussi bien `TaskStatus.PENDING` (valeur) que `status: TaskStatus` (type).
 */
export const TaskStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
} as const;

export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

/** Liste ordonnée des statuts (utile pour itérer dans l'UI). */
export const TASK_STATUSES: TaskStatus[] = [
  TaskStatus.PENDING,
  TaskStatus.IN_PROGRESS,
  TaskStatus.DONE,
];

/** Libellés français associés à chaque statut. */
export const STATUS_LABELS: Record<TaskStatus, string> = {
  PENDING: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminée',
};

/** Une tâche telle que renvoyée par l'API. */
export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

/** Corps de la requête de création (`POST /tasks`). */
export interface CreateTaskDto {
  title: string;
  description?: string;
}

/** Corps de la requête de mise à jour partielle (`PATCH /tasks/:id`). */
export interface UpdateTaskDto {
  title?: string;
  description?: string;
  status?: TaskStatus;
}

/** Filtres de la liste (`GET /tasks?status=&search=`). */
export interface TaskFilters {
  status?: TaskStatus;
  search?: string;
}
