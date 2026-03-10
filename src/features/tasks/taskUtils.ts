import { Task, TaskStatus, User } from '../../types'

export const TASK_STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
]

export const TASK_PRIORITIES = [
  { value: 'low', label: 'Low', color: 'bg-slate-100 text-slate-700' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'high', label: 'High', color: 'bg-red-100 text-red-700' },
] as const

/**
 * Group tasks by their status
 * Testing opportunity: Verify correct grouping of tasks
 */
export function groupTasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  const grouped: Record<TaskStatus, Task[]> = {
    backlog: [],
    'in-progress': [],
    done: [],
  }

  for (const task of tasks) {
    if (grouped[task.status]) {
      grouped[task.status].push(task)
    }
  }

  return grouped
}

/**
 * Move a task to a new column/status
 * Testing opportunity: Verify task moves correctly
 */
export function moveTaskToColumn(
  tasks: Task[],
  taskId: string,
  newStatus: TaskStatus
): Task[] {
  return tasks.map((task) =>
    task.id === taskId
      ? { ...task, status: newStatus, updatedAt: new Date().toISOString() }
      : task
  )
}

/**
 * Filter tasks by assignee
 * Testing opportunity: Verify filtering works correctly
 */
export function filterTasksByUser(tasks: Task[], userId: string | null): Task[] {
  if (!userId) return tasks
  return tasks.filter((task) => task.assigneeId === userId)
}

/**
 * Filter tasks by status
 * Testing opportunity: Verify status filtering
 */
export function filterTasksByStatus(tasks: Task[], status: TaskStatus | 'all'): Task[] {
  if (status === 'all') return tasks
  return tasks.filter((task) => task.status === status)
}

/**
 * Search tasks by title or description
 * Testing opportunity: Verify search is case-insensitive and matches both fields
 */
export function searchTasks(tasks: Task[], query: string): Task[] {
  if (!query.trim()) return tasks
  
  const lowerQuery = query.toLowerCase()
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(lowerQuery) ||
      task.description.toLowerCase().includes(lowerQuery)
  )
}

/**
 * Sort tasks by date
 * Testing opportunity: Verify sorting order
 */
export function sortTasksByDate(
  tasks: Task[],
  order: 'asc' | 'desc' = 'desc'
): Task[] {
  return [...tasks].sort((a, b) => {
    const dateA = new Date(a.updatedAt).getTime()
    const dateB = new Date(b.updatedAt).getTime()
    return order === 'desc' ? dateB - dateA : dateA - dateB
  })
}

/**
 * Sort tasks by priority
 * Testing opportunity: Verify priority ordering (high > medium > low)
 */
export function sortTasksByPriority(tasks: Task[]): Task[] {
  const priorityOrder = { high: 0, medium: 1, low: 2 }
  return [...tasks].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  )
}

/**
 * Get assignee for a task
 * Testing opportunity: Verify correct user lookup
 */
export function getTaskAssignee(task: Task, users: User[]): User | undefined {
  if (!task.assigneeId) return undefined
  return users.find((user) => user.id === task.assigneeId)
}

/**
 * Calculate task statistics for a project
 * Testing opportunity: Verify correct counting
 */
export function getTaskStats(tasks: Task[]) {
  return {
    total: tasks.length,
    backlog: tasks.filter((t) => t.status === 'backlog').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
    highPriority: tasks.filter((t) => t.priority === 'high').length,
  }
}

/**
 * Validate task input
 * Testing opportunity: Verify validation rules
 */
export function validateTaskInput(input: {
  title: string
  description?: string
}): { isValid: boolean; errors: { title?: string; description?: string } } {
  const errors: { title?: string; description?: string } = {}

  if (!input.title.trim()) {
    errors.title = 'Title is required'
  } else if (input.title.length < 3) {
    errors.title = 'Title must be at least 3 characters'
  } else if (input.title.length > 100) {
    errors.title = 'Title must be less than 100 characters'
  }

  if (input.description && input.description.length > 500) {
    errors.description = 'Description must be less than 500 characters'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
