import { Task, TaskStatus, User } from "../../types";
import { TaskCard } from "./TaskCard";
import { TASK_STATUSES } from "./taskUtils";

interface TaskBoardProps {
  groupedTasks: Record<TaskStatus, Task[]>;
  users: User[];
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, newStatus: TaskStatus) => void;
}

export function TaskBoard({
  groupedTasks,
  users,
  onTaskClick,
  onStatusChange,
}: TaskBoardProps) {
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    if (taskId) {
      onStatusChange(taskId, status);
    }
  };

  const getColumnColor = (status: TaskStatus) => {
    switch (status) {
      case "backlog":
        return "border-t-slate-400";
      case "in-progress":
        return "border-t-yellow-500";
      case "done":
        return "border-t-green-500";
      default:
        return "border-t-slate-400";
    }
  };

  return (
    <div className="grid flex-1 grid-cols-1 gap-4 overflow-auto md:grid-cols-3">
      {TASK_STATUSES.map(({ value: status, label }) => (
        <section
          key={status}
          className={`flex flex-col rounded-lg border border-t-4 bg-card ${getColumnColor(status)}`}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, status)}
          aria-label={label}
        >
          <header className="flex items-center justify-between border-b p-3">
            <h3 className="font-semibold">{label}</h3>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
              {groupedTasks[status]?.length || 0}
            </span>
          </header>
          <div className="flex-1 space-y-3 overflow-auto p-3">
            {groupedTasks[status]?.length === 0 ? (
              <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                No tasks
              </div>
            ) : (
              groupedTasks[status]?.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  users={users}
                  onClick={() => onTaskClick(task)}
                  onDragStart={(e) => handleDragStart(e, task.id)}
                />
              ))
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
