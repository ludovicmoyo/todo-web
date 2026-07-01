import {
  STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from '../types/task';
import { StatusBadge } from './StatusBadge';

interface TaskItemProps {
  task: Task;
  updatingStatus?: boolean;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: TaskStatus) => void;
}

/** Formate une date ISO en date/heure lisible (français). */
function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Carte d'une tâche avec ses actions (statut rapide, éditer, supprimer). */
export function TaskItem({
  task,
  updatingStatus = false,
  onEdit,
  onDelete,
  onStatusChange,
}: TaskItemProps) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold text-slate-900">{task.title}</h3>
        <StatusBadge status={task.status} />
      </div>

      {task.description && (
        <p className="text-sm text-slate-600">{task.description}</p>
      )}

      <p className="text-xs text-slate-400">Créée le {formatDate(task.createdAt)}</p>

      <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        {/* Changement de statut rapide (sans ouvrir la modale) */}
        <div className="flex items-center gap-2">
          <label htmlFor={`status-${task.id}`} className="sr-only">
            Changer le statut
          </label>
          <select
            id={`status-${task.id}`}
            value={task.status}
            disabled={updatingStatus}
            onChange={(event) =>
              onStatusChange(task, event.target.value as TaskStatus)
            }
            className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-60"
          >
            {TASK_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-md px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            Éditer
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="rounded-md px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            Supprimer
          </button>
        </div>
      </div>
    </li>
  );
}
