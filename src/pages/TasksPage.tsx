import { useState } from 'react';
import { TaskFilters } from '../components/TaskFilters';
import { TaskList } from '../components/TaskList';
import { TaskForm, type TaskFormValues } from '../components/TaskForm';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  useCreateTask,
  useDeleteTask,
  useTasks,
  useUpdateTask,
} from '../hooks/useTasks';
import { useDebounce } from '../hooks/useDebounce';
import { getErrorMessage } from '../lib/errors';
import type { Task, TaskStatus } from '../types/task';

/**
 * Page principale (protégée) : la vue To-Do complète.
 * Rendue à l'intérieur du layout `ProtectedRoute` (Navbar + contenu).
 */
export function TasksPage() {
  // --- Filtres ---
  const [statusFilter, setStatusFilter] = useState<TaskStatus | undefined>(
    undefined,
  );
  const [searchInput, setSearchInput] = useState('');
  // La recherche envoyée à l'API est debouncée (~300 ms) pour limiter les requêtes.
  const debouncedSearch = useDebounce(searchInput, 300);
  const hasActiveFilters =
    statusFilter !== undefined || debouncedSearch.trim().length > 0;

  // --- État des modales ---
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  // --- Données & mutations ---
  const tasksQuery = useTasks({
    status: statusFilter,
    search: debouncedSearch,
  });
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();

  const tasks = tasksQuery.data ?? [];
  const submitting = createMutation.isPending || updateMutation.isPending;
  // Identifiant de la tâche dont le statut est en cours de changement rapide.
  const updatingTaskId = updateMutation.isPending
    ? (updateMutation.variables?.id ?? null)
    : null;

  // --- Handlers ---
  function openCreateForm() {
    setEditingTask(null);
    setFormOpen(true);
  }

  function openEditForm(task: Task) {
    setEditingTask(task);
    setFormOpen(true);
  }

  function handleSubmit(values: TaskFormValues) {
    const description = values.description?.trim()
      ? values.description.trim()
      : undefined;

    if (editingTask) {
      updateMutation.mutate(
        {
          id: editingTask.id,
          data: { title: values.title, description, status: values.status },
        },
        { onSuccess: () => setFormOpen(false) },
      );
    } else {
      createMutation.mutate(
        { title: values.title, description },
        { onSuccess: () => setFormOpen(false) },
      );
    }
  }

  function handleQuickStatusChange(task: Task, status: TaskStatus) {
    if (status === task.status) return;
    updateMutation.mutate({ id: task.id, data: { status } });
  }

  function confirmDelete() {
    if (!taskToDelete) return;
    deleteMutation.mutate(taskToDelete.id, {
      onSuccess: () => setTaskToDelete(null),
    });
  }

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* En-tête */}
        <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Gestion des tâches
            </h1>
            <p className="text-sm text-slate-500">
              {tasksQuery.isSuccess
                ? `${tasks.length} tâche${tasks.length > 1 ? 's' : ''}`
                : 'Chargement…'}
            </p>
          </div>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            + Nouvelle tâche
          </button>
        </header>

        {/* Filtres */}
        <div className="mb-6">
          <TaskFilters
            status={statusFilter}
            search={searchInput}
            onStatusChange={setStatusFilter}
            onSearchChange={setSearchInput}
          />
        </div>

        {/* Liste */}
        <TaskList
          tasks={tasks}
          isLoading={tasksQuery.isLoading}
          isError={tasksQuery.isError}
          errorMessage={
            tasksQuery.error ? getErrorMessage(tasksQuery.error) : undefined
          }
          hasActiveFilters={hasActiveFilters}
          updatingTaskId={updatingTaskId}
          onEdit={openEditForm}
          onDelete={setTaskToDelete}
          onStatusChange={handleQuickStatusChange}
        />
      </div>

      {/* Modale création / édition */}
      <TaskForm
        open={formOpen}
        onOpenChange={setFormOpen}
        task={editingTask}
        submitting={submitting}
        onSubmit={handleSubmit}
      />

      {/* Confirmation de suppression */}
      <ConfirmDialog
        open={taskToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setTaskToDelete(null);
        }}
        title="Supprimer la tâche"
        description={
          taskToDelete
            ? `« ${taskToDelete.title} » sera définitivement supprimée.`
            : undefined
        }
        confirmLabel="Supprimer"
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
