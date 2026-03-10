import { useState, useEffect } from 'react'
import { Task, User, TaskStatus } from '../../types'
import { useUpdateTask, useDeleteTask } from './useTasks'
import { validateTaskInput, TASK_STATUSES, TASK_PRIORITIES } from './taskUtils'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { X, Trash2 } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface TaskModalProps {
  task: Task
  users: User[]
  onClose: () => void
}

export function TaskModal({ task, users, onClose }: TaskModalProps) {
  const updateTask = useUpdateTask()
  const deleteTask = useDeleteTask()

  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description)
  const [status, setStatus] = useState<TaskStatus>(task.status)
  const [assigneeId, setAssigneeId] = useState<string | null>(task.assigneeId)
  const [priority, setPriority] = useState(task.priority)
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({})
  const [isDeleting, setIsDeleting] = useState(false)

  const hasChanges =
    title !== task.title ||
    description !== task.description ||
    status !== task.status ||
    assigneeId !== task.assigneeId ||
    priority !== task.priority

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const handleSave = async () => {
    const validation = validateTaskInput({ title, description })
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setErrors({})

    try {
      await updateTask.mutateAsync({
        id: task.id,
        input: {
          title,
          description,
          status,
          assigneeId,
          priority,
        },
      })
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  const handleDelete = async () => {
    if (!isDeleting) {
      setIsDeleting(true)
      return
    }

    try {
      await deleteTask.mutateAsync(task.id)
      onClose()
    } catch {
      // Error handled by mutation
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" data-testid="task-modal">
      <div 
        className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-lg bg-card shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-semibold">Edit Task</h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close modal">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-4">
          {/* Title */}
          <div>
            <label htmlFor="task-title" className="mb-1.5 block text-sm font-medium">
              Title
            </label>
            <Input
              id="task-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              aria-invalid={!!errors.title}
              data-testid="task-title-input"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-destructive">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="task-description" className="mb-1.5 block text-sm font-medium">
              Description
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              data-testid="task-description-input"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-destructive">{errors.description}</p>
            )}
          </div>

          {/* Status */}
          <div>
            <label htmlFor="task-status" className="mb-1.5 block text-sm font-medium">
              Status
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              data-testid="task-status-select"
            >
              {TASK_STATUSES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Assignee */}
          <div>
            <label htmlFor="task-assignee" className="mb-1.5 block text-sm font-medium">
              Assignee
            </label>
            <select
              id="task-assignee"
              value={assigneeId || ''}
              onChange={(e) => setAssigneeId(e.target.value || null)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              data-testid="task-assignee-select"
            >
              <option value="">Unassigned</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label htmlFor="task-priority" className="mb-1.5 block text-sm font-medium">
              Priority
            </label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              data-testid="task-priority-select"
            >
              {TASK_PRIORITIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Meta info */}
          <div className="rounded-md bg-muted p-3 text-sm text-muted-foreground">
            <p>
              Created {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}
            </p>
            <p>
              Last updated {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t p-4">
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={deleteTask.isPending}
          >
            <Trash2 className="mr-1 h-4 w-4" />
            {isDeleting ? 'Confirm Delete?' : 'Delete'}
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={!hasChanges || updateTask.isPending}
            >
              {updateTask.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
