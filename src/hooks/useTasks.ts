import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from '../api/tasks.api';
import type { CreateTaskDto, TaskFilters, UpdateTaskDto } from '../types/task';
import { getErrorMessage } from '../lib/errors';

/** Clé racine du cache React Query pour les tâches. */
const TASKS_KEY = ['tasks'] as const;

/**
 * Récupère la liste des tâches selon les filtres.
 * La clé inclut les filtres : changer de statut/recherche déclenche
 * automatiquement une nouvelle requête (et met en cache chaque combinaison).
 */
export function useTasks(filters: TaskFilters) {
  return useQuery({
    queryKey: [...TASKS_KEY, filters],
    queryFn: () => getTasks(filters),
  });
}

/** Création d'une tâche + invalidation du cache et toast de retour. */
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTaskDto) => createTask(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TASKS_KEY });
      toast.success('Tâche créée avec succès.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/** Mise à jour partielle d'une tâche + invalidation du cache. */
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskDto }) =>
      updateTask(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TASKS_KEY });
      toast.success('Tâche mise à jour.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

/** Suppression d'une tâche + invalidation du cache. */
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TASKS_KEY });
      toast.success('Tâche supprimée.');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}
