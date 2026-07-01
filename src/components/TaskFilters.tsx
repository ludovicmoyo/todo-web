import clsx from 'clsx';
import { STATUS_LABELS, TASK_STATUSES, type TaskStatus } from '../types/task';

interface TaskFiltersProps {
  /** Statut sélectionné (undefined = « Tous »). */
  status?: TaskStatus;
  /** Texte de recherche brut (non debouncé). */
  search: string;
  onStatusChange: (status: TaskStatus | undefined) => void;
  onSearchChange: (search: string) => void;
}

/** Options du filtre de statut, précédées de « Tous ». */
const STATUS_OPTIONS: { value: TaskStatus | undefined; label: string }[] = [
  { value: undefined, label: 'Tous' },
  ...TASK_STATUSES.map((status) => ({
    value: status,
    label: STATUS_LABELS[status],
  })),
];

/** Barre de filtres : boutons de statut + champ de recherche. */
export function TaskFilters({
  status,
  search,
  onStatusChange,
  onSearchChange,
}: TaskFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Filtre par statut (segmented control) */}
      <div
        className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1"
        role="group"
        aria-label="Filtrer par statut"
      >
        {STATUS_OPTIONS.map((option) => {
          const active = option.value === status;
          return (
            <button
              key={option.label}
              type="button"
              aria-pressed={active}
              onClick={() => onStatusChange(option.value)}
              className={clsx(
                'rounded-md px-3 py-1.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-400',
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Recherche texte */}
      <div className="relative sm:w-64">
        <label htmlFor="task-search" className="sr-only">
          Rechercher une tâche
        </label>
        <input
          id="task-search"
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Rechercher…"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>
    </div>
  );
}
