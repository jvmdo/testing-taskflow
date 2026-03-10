import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchProjectTasks, createTask, updateTask, deleteTask, fetchUsers } from './tasksApi'
import { CreateTaskInput, UpdateTaskInput, Task } from '../../types'
import { tasks as mockTasks } from '../../mocks/data'

export function useProjectTasks(projectId: string) {
  return useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => fetchProjectTasks(projectId),
    select: (data) => data.tasks,
    enabled: !!projectId,
  })
}

// Hook for dashboard - fetches all tasks
export function useTasks() {
  return useQuery({
    queryKey: ['all-tasks'],
    queryFn: async () => {
      // In a real app, you'd have an endpoint for all tasks
      // For now, we return mock tasks directly
      return mockTasks
    },
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', variables.projectId] })
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateTaskInput }) => updateTask(id, input),
    onMutate: async ({ id, input }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['tasks'] })

      // Snapshot previous value
      const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

      // Optimistically update
      queryClient.setQueriesData<{ tasks: Task[] }>(
        { queryKey: ['tasks'] },
        (old) => {
          if (!old) return old
          return {
            tasks: old.tasks.map((task) =>
              task.id === id ? { ...task, ...input } : task
            ),
          }
        }
      )

      return { previousTasks }
    },
    onError: (_err, _variables, context) => {
      // Rollback on error
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks'], context.previousTasks)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['all-tasks'] })
    },
  })
}

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
    select: (data) => data.users,
  })
}
