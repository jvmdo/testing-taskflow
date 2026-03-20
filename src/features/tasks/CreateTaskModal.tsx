import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { TaskStatus, User } from "../../types";
import { TASK_PRIORITIES, TASK_STATUSES, validateTaskInput } from "./taskUtils";
import { useCreateTask } from "./useTasks";

interface CreateTaskModalProps {
  projectId: string;
  users: User[];
  onClose: () => void;
}

export function CreateTaskModal({
  projectId,
  users,
  onClose,
}: CreateTaskModalProps) {
  const createTask = useCreateTask();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("backlog");
  const [assigneeId, setAssigneeId] = useState<string | null>(null);
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
  }>({});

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateTaskInput({ title, description });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});

    try {
      await createTask.mutateAsync({
        title,
        description,
        status,
        assigneeId,
        projectId,
        priority,
      });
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
        <div className="flex items-center justify-between border-b p-4">
          <h2 id="title" className="text-lg font-semibold">
            Create New Task
          </h2>
          <Button
            size="icon"
            variant="ghost"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <div>
            <label
              htmlFor="new-task-title"
              className="mb-1.5 block text-sm font-medium"
            >
              Title
            </label>
            <Input
              id="new-task-title"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              autoFocus
              aria-invalid={!!errors.title}
              aria-describedby="title-error"
            />
            {errors.title && (
              <p
                id="title-error"
                className="mt-1 text-sm text-destructive"
                role="alert"
              >
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-task-description"
              className="mb-1.5 block text-sm font-medium"
            >
              Description
            </label>
            <textarea
              id="new-task-description"
              name="description"
              placeholder="Add more details..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              aria-describedby="description-error"
            />
            {errors.description && (
              <p
                id="description-error"
                className="mt-1 text-sm text-destructive"
              >
                {errors.description}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-task-status"
              className="mb-1.5 block text-sm font-medium"
            >
              Status
            </label>
            <select
              id="new-task-status"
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

          <div>
            <label
              htmlFor="new-task-assignee"
              className="mb-1.5 block text-sm font-medium"
            >
              Assignee
            </label>
            <select
              id="new-task-assignee"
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

          <div>
            <label
              htmlFor="new-task-priority"
              className="mb-1.5 block text-sm font-medium"
            >
              Priority
            </label>
            <select
              id="new-task-priority"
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

          {createTask.error && (
            <p role="alert" className="text-red-500">
              {createTask.error.message}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={createTask.isPending}>
              {createTask.isPending ? "Creating..." : "Create Task"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
