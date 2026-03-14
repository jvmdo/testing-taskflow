import { AlertCircle, ArrowLeft, Plus } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Task, TaskStatus } from "../../types";
import { CreateTaskModal } from "../tasks/CreateTaskModal";
import { TaskBoard } from "../tasks/TaskBoard";
import { TaskFilters } from "../tasks/TaskFilters";
import { TaskModal } from "../tasks/TaskModal";
import {
  filterTasksByStatus,
  filterTasksByUser,
  groupTasksByStatus,
  searchTasks,
} from "../tasks/taskUtils";
import { useProjectTasks, useUpdateTask, useUsers } from "../tasks/useTasks";
import { useProject } from "./useProjects";

export function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const {
    data: project,
    isLoading: projectLoading,
    error: projectError,
  } = useProject(id!);
  const {
    data: tasks,
    isLoading: tasksLoading,
    error: tasksError,
  } = useProjectTasks(id!);
  const { data: users } = useUsers();
  const updateTask = useUpdateTask();

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string | null>(null);

  const isLoading = projectLoading || tasksLoading;
  const error = projectError || tasksError;

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="loading board"
        className="flex items-center justify-center py-12"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
        <h1 className="mt-2 text-lg font-semibold">Failed to load project</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {error?.message || "Project not found"}
        </p>
        <Link to="/dashboard">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  // Apply filters
  let filteredTasks = tasks || [];
  filteredTasks = searchTasks(filteredTasks, searchQuery);
  filteredTasks = filterTasksByUser(filteredTasks, assigneeFilter);
  filteredTasks = filterTasksByStatus(filteredTasks, statusFilter);

  const groupedTasks = groupTasksByStatus(filteredTasks);

  const handleTaskStatusChange = async (
    taskId: string,
    newStatus: TaskStatus,
  ) => {
    await updateTask.mutateAsync({ id: taskId, input: { status: newStatus } });
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="mb-6">
        <Link
          to="/dashboard"
          className="mb-2 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back to Dashboard
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold">{project.name}</h1>
            <p className="mt-1 text-muted-foreground">{project.description}</p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>
      </div>

      {/* Filters */}
      <TaskFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        assigneeFilter={assigneeFilter}
        onAssigneeFilterChange={setAssigneeFilter}
        users={users || []}
      />

      {/* Task Board */}
      <TaskBoard
        groupedTasks={groupedTasks}
        users={users || []}
        onTaskClick={handleTaskClick}
        onStatusChange={handleTaskStatusChange}
      />

      {/* Task Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          users={users || []}
          onClose={() => setSelectedTask(null)}
        />
      )}

      {/* Create Task Modal */}
      {isCreateModalOpen && (
        <CreateTaskModal
          projectId={id!}
          users={users || []}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}
    </div>
  );
}
