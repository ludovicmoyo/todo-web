import { useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from '../types/task';

/**
 * Schéma de validation partagé création/édition.
 * - title : obligatoire, 3 à 100 caractères
 * - description : optionnelle, 500 caractères max
 * - status : uniquement pertinent à l'édition
 */
const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Le titre doit contenir au moins 3 caractères.')
    .max(100, 'Le titre ne peut pas dépasser 100 caractères.'),
  description: z
    .string()
    .trim()
    .max(500, 'La description ne peut pas dépasser 500 caractères.')
    .optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'DONE']).optional(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Tâche à éditer ; absente en mode création. */
  task?: Task | null;
  submitting?: boolean;
  onSubmit: (values: TaskFormValues) => void;
}

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';

/**
 * Modale de création / édition d'une tâche.
 * Réutilisée pour les deux cas : la présence de `task` bascule en mode édition
 * (titre de la modale, champ statut visible et valeurs pré-remplies).
 */
export function TaskForm({
  open,
  onOpenChange,
  task,
  submitting = false,
  onSubmit,
}: TaskFormProps) {
  const isEditing = Boolean(task);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: { title: '', description: '', status: 'PENDING' },
  });

  // Ré-initialise le formulaire à chaque ouverture (valeurs de la tâche ou vide).
  useEffect(() => {
    if (!open) return;
    reset({
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status ?? 'PENDING',
    });
  }, [open, task, reset]);

  const descriptionLength = (watch('description') ?? '').length;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[90vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-6 shadow-xl focus:outline-none">
          <Dialog.Title className="text-lg font-semibold text-slate-900">
            {isEditing ? 'Modifier la tâche' : 'Nouvelle tâche'}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-slate-500">
            {isEditing
              ? 'Mettez à jour les informations de la tâche.'
              : 'Renseignez le titre et une description optionnelle.'}
          </Dialog.Description>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-4 flex flex-col gap-4"
            noValidate
          >
            {/* Titre */}
            <div>
              <label
                htmlFor="task-title"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Titre
              </label>
              <input
                id="task-title"
                type="text"
                autoFocus
                className={inputClass}
                aria-invalid={Boolean(errors.title)}
                {...register('title')}
              />
              {errors.title && (
                <p role="alert" className="mt-1 text-xs text-red-600">
                  {errors.title.message}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="task-description"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Description{' '}
                <span className="font-normal text-slate-400">(optionnel)</span>
              </label>
              <textarea
                id="task-description"
                rows={4}
                className={inputClass}
                aria-invalid={Boolean(errors.description)}
                {...register('description')}
              />
              <div className="mt-1 flex justify-between">
                {errors.description ? (
                  <p role="alert" className="text-xs text-red-600">
                    {errors.description.message}
                  </p>
                ) : (
                  <span />
                )}
                <span className="text-xs text-slate-400">
                  {descriptionLength}/500
                </span>
              </div>
            </div>

            {/* Statut (édition uniquement) */}
            {isEditing && (
              <div>
                <label
                  htmlFor="task-status"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Statut
                </label>
                <select
                  id="task-status"
                  className={inputClass}
                  {...register('status')}
                >
                  {TASK_STATUSES.map((status: TaskStatus) => (
                    <option key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-2 flex justify-end gap-3">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400"
                >
                  Annuler
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? 'Enregistrement…'
                  : isEditing
                    ? 'Enregistrer'
                    : 'Créer'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
