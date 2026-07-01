import clsx from 'clsx';
import { STATUS_LABELS, type TaskStatus } from '../types/task';

/** Classes Tailwind (fond + texte) pour chaque statut. */
const STATUS_STYLES: Record<TaskStatus, string> = {
  PENDING: 'bg-amber-100 text-amber-800 ring-amber-600/20',
  IN_PROGRESS: 'bg-blue-100 text-blue-800 ring-blue-600/20',
  DONE: 'bg-green-100 text-green-800 ring-green-600/20',
};

/** Petit badge coloré indiquant le statut d'une tâche. */
export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        STATUS_STYLES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
