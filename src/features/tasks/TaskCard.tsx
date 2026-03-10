import { Task, User } from '../../types'
import { getTaskAssignee, TASK_PRIORITIES } from './taskUtils'
import { formatDistanceToNow } from 'date-fns'

interface TaskCardProps {
  task: Task
  users: User[]
  onClick: () => void
  onDragStart: (e: React.DragEvent) => void
}

export function TaskCard({ task, users, onClick, onDragStart }: TaskCardProps) {
  const assignee = getTaskAssignee(task, users)
  const priorityConfig = TASK_PRIORITIES.find((p) => p.value === task.priority)

  return (
    <div
      className="cursor-pointer rounded-lg border bg-background p-3 shadow-xs transition-shadow hover:shadow-md"
      onClick={onClick}
      draggable
      onDragStart={onDragStart}
      data-testid={`task-card-${task.id}`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h4 className="font-medium leading-tight">{task.title}</h4>
        {priorityConfig && (
          <span
            className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${priorityConfig.color}`}
          >
            {priorityConfig.label}
          </span>
        )}
      </div>
      {task.description && (
        <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
          {task.description}
        </p>
      )}
      <div className="flex items-center justify-between">
        {assignee ? (
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
              {assignee.name.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-muted-foreground">{assignee.name}</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Unassigned</span>
        )}
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
        </span>
      </div>
    </div>
  )
}
