import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { render, screen } from "../../../test/test-utils";
import { Task, User } from "../../../types";
import { TaskCard } from "../TaskCard";
import { getTaskAssignee } from "../taskUtils";

const mockTasks: Task[] = [
  {
    id: "task-1",
    title: "Task in Backlog",
    description: "Description 1",
    status: "backlog",
    assigneeId: "user-1",
    projectId: "project-1",
    priority: "high",
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-18T15:00:00Z",
  },
  {
    id: "task-2",
    title: "Task in Progress",
    description: "Description 2",
    status: "in-progress",
    assigneeId: "user-2",
    projectId: "project-1",
    priority: "medium",
    createdAt: "2024-01-16T10:00:00Z",
    updatedAt: "2024-01-19T12:00:00Z",
  },
  {
    id: "task-3",
    title: "Completed Task",
    description: "",
    status: "done",
    assigneeId: null,
    projectId: "project-1",
    priority: "low",
    createdAt: "2024-01-17T10:00:00Z",
    updatedAt: "2024-01-20T10:00:00Z",
  },
];

const mockUsers: User[] = [
  { id: "user-1", email: "john@example.com", name: "John Doe", role: "admin" },
  {
    id: "user-2",
    email: "jane@example.com",
    name: "Jane Smith",
    role: "member",
  },
];

const mockOnTaskClick = vi.fn();
const mockOnDragStart = vi.fn();

describe("TaskBoard", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    render(
      <>
        {mockTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            users={mockUsers}
            onClick={mockOnTaskClick}
            onDragStart={mockOnDragStart}
          />
        ))}
      </>,
    );
  });

  it("should call onClick when a task is clicked", async () => {
    const user = userEvent.setup();

    await user.click(
      screen.getByRole("heading", {
        level: 4,
        name: RegExp(mockTasks[0].title, "i"),
      }),
    );

    expect(mockOnTaskClick).toHaveBeenCalledOnce();
  });

  it("should show task title", () => {
    mockTasks.forEach((task) => {
      expect(
        screen.getByRole("heading", {
          level: 4,
          name: RegExp(task.title, "i"),
        }),
      ).toBeInTheDocument();
    });
  });

  it("should show task priority badges", () => {
    mockTasks.forEach((task) => {
      expect(
        screen.getByLabelText(RegExp(`priority: ${task.priority}`, "i")),
      ).toBeInTheDocument();
    });
  });

  it("should show task description if provided", () => {
    mockTasks.forEach((task) => {
      if (task.description) {
        expect(
          screen.getByText(RegExp(task.description, "i")),
        ).toBeInTheDocument();
      }
    });
  });

  it("should show assignee information on task cards", () => {
    mockTasks.forEach((task) => {
      if (task.assigneeId) {
        const assignee = getTaskAssignee(task, mockUsers);
        expect(
          screen.getByText(RegExp(assignee?.name!, "i")),
        ).toBeInTheDocument();
      }
    });
  });

  it('should show "Unassigned" for tasks without assignee', () => {
    mockTasks.forEach((task) => {
      if (!task.assigneeId) {
        expect(screen.getByText(/unassigned/i)).toBeInTheDocument();
      }
    });
  });
});
