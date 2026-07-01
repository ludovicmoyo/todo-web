import type { Task, TaskStatus } from '../types/task';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  isLoading: boolean;
  isError: boolean;
  errorMessage?: string;
  /** Vrai si un filtre statut/recherche est actif (adapte le message vide). */
  hasActiveFilters: boolean;
  /** Identifiant de la tâche dont le statut est en cours de mise à jour. */
  updatingTaskId?: string | null;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}

/** Cartes « squelette » affichées pendant le chargement. */
function SkeletonGrid() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <li
          key={index}
          className="h-40 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="h-4 w-2/3 rounded bg-slate-200" />
          <div className="mt-3 h-3 w-full rounded bg-slate-100" />
          <div className="mt-2 h-3 w-4/5 rounded bg-slate-100" />
        </li>
      ))}
    </ul>
  );
}

/** État générique centré (vide / erreur). */
function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 py-16 text-center">
      <p className="text-sm font-medium text-slate-700">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

/** Liste des tâches, gérant les états chargement / erreur / vide. */
export function TaskList({
  tasks,
  isLoading,
  isError,
  errorMessage,
  hasActiveFilters,
  updatingTaskId,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskListProps) {
  if (isLoading) {
    return <SkeletonGrid />;
  }

  if (isError) {
    return (
      <EmptyState
        title="Impossible de charger les tâches"
        description={
          errorMessage ??
          'Vérifiez que l’API est démarrée et accessible, puis réessayez.'
        }
      />
    );
  }

  if (tasks.length === 0) {
    return (
      <EmptyState
        title="Aucune tâche"
        description={
          hasActiveFilters
            ? 'Aucune tâche ne correspond aux filtres sélectionnés.'
            : 'Créez votre première tâche pour commencer.'
        }
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          updatingStatus={updatingTaskId === task.id}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </ul>
  );
}
