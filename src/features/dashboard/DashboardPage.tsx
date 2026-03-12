import { formatDistanceToNow } from "date-fns";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FolderKanban,
  Plus,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { useAuth } from "../auth/AuthContext";
import { useCreateProject, useProjects } from "../projects/useProjects";
import { useTasks } from "../tasks/useTasks";
import Stats from "./Stats";

export function DashboardPage() {
  const { user } = useAuth();
  const { data: projects, isLoading, error } = useProjects();
  const { data: recentTasks } = useTasks();
  const createProject = useCreateProject();

  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDescription, setNewProjectDescription] = useState("");

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    try {
      await createProject.mutateAsync({
        name: newProjectName,
        description: newProjectDescription,
      });
      setNewProjectName("");
      setNewProjectDescription("");
      setIsCreating(false);
    } catch {
      // Error handled by mutation
    }
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="loading projects"
        className="flex items-center justify-center py-12"
      >
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
        <h2 className="mt-2 text-lg font-semibold">Failed to load projects</h2>
        <p className="mt-1 text-sm text-muted-foreground">{error.message}</p>
      </div>
    );
  }

  const userTasks =
    recentTasks?.filter((t) => t.assigneeId === user?.id).slice(0, 5) || [];

  return (
    <div className="space-y-6">
      <section className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name}</h1>
          <p className="text-muted-foreground">
            Here&apos;s what&apos;s happening with your projects
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </section>

      {/* Create Project Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <section className="w-full max-w-md rounded-lg bg-card p-6 shadow-lg">
            <h2 className="mb-4 text-lg font-semibold">Create New Project</h2>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label
                  htmlFor="project-name"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Project Name
                </label>
                <Input
                  id="project-name"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="My awesome project"
                  autoFocus
                />
              </div>
              <div>
                <label
                  htmlFor="project-description"
                  className="mb-1.5 block text-sm font-medium"
                >
                  Description
                </label>
                <Input
                  id="project-description"
                  value={newProjectDescription}
                  onChange={(e) => setNewProjectDescription(e.target.value)}
                  placeholder="Brief description of the project"
                />
              </div>
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreating(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createProject.isPending}>
                  {createProject.isPending ? "Creating..." : "Create Project"}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* Stats */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">Statistics</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stats
            icon={FolderKanban}
            term="Total Projects"
            definition={projects?.length}
          />
          <Stats
            icon={Clock}
            iconColor="text-yellow-600"
            iconBgColor="bg-yellow-500/10"
            term="In Progress"
            definition={
              recentTasks?.filter((t) => t.status === "in-progress").length
            }
          />
          <Stats
            icon={CheckCircle2}
            iconColor="text-green-600"
            iconBgColor="bg-green-500/10"
            term="Completed"
            definition={recentTasks?.filter((t) => t.status === "done").length}
          />
          <Stats
            icon={AlertCircle}
            iconColor="text-muted-foreground"
            iconBgColor="bg-muted"
            term="Backlog"
            definition={
              recentTasks?.filter((t) => t.status === "backlog").length
            }
          />
        </div>
      </section>

      {/* Projects Grid */}
      <section>
        <h2 className="mb-4 text-lg font-semibold">Your Projects</h2>
        {projects?.length === 0 ? (
          <div className="rounded-lg border border-dashed bg-card p-8 text-center">
            <FolderKanban className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-medium">No projects yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Create your first project to get started
            </p>
            <Button className="mt-4" onClick={() => setIsCreating(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Project
            </Button>
          </div>
        ) : (
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects?.map((project) => (
              <li
                key={project.id}
                className="p-4 group rounded-lg border bg-card transition-shadow hover:shadow-md"
              >
                <Link to={`/project/${project.id}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <FolderKanban className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                  <h3 className="mt-3 font-semibold group-hover:text-primary">
                    {project.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                    {project.description}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Updated{" "}
                    {formatDistanceToNow(new Date(project.updatedAt), {
                      addSuffix: true,
                    })}
                  </p>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Recent Tasks */}
      {userTasks.length > 0 && (
        <section>
          <h2 className="mb-4 text-lg font-semibold">Your Recent Tasks</h2>
          <ol className="rounded-lg border bg-card">
            {userTasks.map((task, index) => (
              <li
                key={task.id}
                className={`flex items-center justify-between p-4 ${
                  index !== userTasks.length - 1 ? "border-b" : ""
                }`}
              >
                <div>
                  <p className="font-medium">{task.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {projects?.find((p) => p.id === task.projectId)?.name}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    task.status === "done"
                      ? "bg-green-100 text-green-700"
                      : task.status === "in-progress"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {task.status === "in-progress"
                    ? "In Progress"
                    : task.status.charAt(0).toUpperCase() +
                      task.status.slice(1)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
