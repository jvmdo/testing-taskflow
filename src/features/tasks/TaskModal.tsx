import { formatDistanceToNow } from "date-fns";
import { Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Task, TaskStatus, User } from "../../types";
import { TASK_PRIORITIES, TASK_STATUSES, validateTaskInput } from "./taskUtils";
import { useDeleteTask, useUpdateTask } from "./useTasks";

interface TaskModalProps {
  task: Task;
  users: User[];
  onClose: () => void;
}

export function TaskModal({ task, users, onClose }: TaskModalProps) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [assigneeId, setAssigneeId] = useState<string | null>(task.assigneeId);
  const [priority, setPriority] = useState(task.priority);
  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
  }>({});
  const [isDeleting, setIsDeleting] = useState(false);

  const hasChanges =
    title !== task.title ||
    description !== task.description ||
    status !== task.status ||
    assigneeId !== task.assigneeId ||
    priority !== task.priority;

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleSave = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validation = validateTaskInput({ title, description });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});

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
      });
      onClose();
    } catch {
      // Error handled by mutation
    }
  };

  const handleDelete = async () => {
    if (!isDeleting) {
      setIsDeleting(true);
      return;
    }

    try {
      await deleteTask.mutateAsync(task.id);
      onClose();
    } catch {
      // Error handled by mutation
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="title"
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-lg bg-card shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b p-4">
          <h2 id="title" className="text-lg font-semibold">
            Edit Task
          </h2>
          <Button
            size="icon"
            variant="ghost"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </Button>
        </header>

        <form id="task-form" onSubmit={handleSave} className="space-y-4 p-4">
          {/* Title */}
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-sm font-medium"
            >
              Title
            </label>
            <Input
              id="task-title"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task title"
              aria-invalid={!!errors.title}
              aria-describedby="task-title-error"
            />
            {errors.title && (
              <p
                id="task-title-error"
                className="mt-1 text-sm text-destructive"
                role="alert"
              >
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 block text-sm font-medium"
            >
              Description
            </label>
            <textarea
              id="task-description"
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-destructive">
                {errors.description}
              </p>
            )}
          </div>

          {/* Status */}
          <div>
            <label
              htmlFor="task-status"
              className="mb-1.5 block text-sm font-medium"
            >
              Status
            </label>
            <select
              id="task-status"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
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
            <label
              htmlFor="task-assignee"
              className="mb-1.5 block text-sm font-medium"
            >
              Assignee
            </label>
            <select
              id="task-assignee"
              name="assignee"
              value={assigneeId || ""}
              onChange={(e) => setAssigneeId(e.target.value || null)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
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
            <label
              htmlFor="task-priority"
              className="mb-1.5 block text-sm font-medium"
            >
              Priority
            </label>
            <select
              id="task-priority"
              name="priority"
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as "low" | "medium" | "high")
              }
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {TASK_PRIORITIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </form>

        {/* Meta info */}
        <dl className="m-3 mt-0 rounded-md bg-muted p-3 text-sm text-muted-foreground">
          <div className="flex">
            <dt>Created</dt>&nbsp;
            <dd>
              <time dateTime={task.createdAt}>
                {formatDistanceToNow(new Date(task.createdAt), {
                  addSuffix: true,
                })}
              </time>
            </dd>
          </div>

          <div className="flex">
            <dt>Last updated</dt>&nbsp;
            <dd>
              <time dateTime={task.updatedAt}>
                {formatDistanceToNow(new Date(task.updatedAt), {
                  addSuffix: true,
                })}
              </time>
            </dd>
          </div>
        </dl>

        {updateTask.isError && <p role="alert">{updateTask.error.message}</p>}

        <footer className="flex items-center justify-between border-t p-4">
          <Button
            size="sm"
            variant="destructive"
            disabled={deleteTask.isPending}
            onClick={handleDelete}
          >
            <Trash2 className="mr-1 h-4 w-4" />
            {isDeleting ? "Confirm Delete?" : "Delete"}
          </Button>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              form="task-form"
              disabled={!hasChanges || updateTask.isPending}
            >
              {updateTask.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}
