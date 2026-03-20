import { describe, expect, it } from "vitest";
import {
  cleanup,
  fireEvent,
  getAllBoards,
  render,
  screen,
  within,
} from "../../../test/test-utils";
import { Task, TaskStatus, User } from "../../../types";
import { TaskBoard } from "../TaskBoard";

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
    description: "Description 3",
    status: "done",
    assigneeId: "user-1",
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

const groupedTasks: Record<TaskStatus, Task[]> = {
  backlog: mockTasks.filter((t) => t.status === "backlog"),
  "in-progress": mockTasks.filter((t) => t.status === "in-progress"),
  done: mockTasks.filter((t) => t.status === "done"),
};

const mockOnTaskClick = vi.fn();
const mockOnStatusChange = vi.fn();

describe("TaskBoard", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    render(
      <TaskBoard
        groupedTasks={groupedTasks}
        users={mockUsers}
        onStatusChange={mockOnStatusChange}
        onTaskClick={mockOnTaskClick}
      />,
    );
  });

  it("should render all three columns", () => {
    const boards = getAllBoards();

    Object.values(boards).forEach((board) => {
      expect(board).toBeInTheDocument();
    });
  });

  it("should display correct task count in each column", () => {
    const boards = getAllBoards();

    Object.entries(boards).forEach(([key, board]) => {
      const name = key.split("-").join(" ");
      const heading = within(board).getByRole("heading", {
        level: 3,
        name: RegExp(`^${name}$`, "i"),
      });
      const countBadge = heading.nextElementSibling;

      expect(Number(countBadge?.textContent)).toBe(
        groupedTasks[key as TaskStatus].length,
      );
    });
  });

  it("should render tasks in correct columns", () => {
    const boards = getAllBoards();
    Object.entries(groupedTasks).forEach(([key, tasks]) => {
      const name = key as TaskStatus;
      tasks.forEach((task) => {
        expect(boards[name]).toHaveTextContent(task.title);
      });
    });
  });

  it('should display "No tasks" message for empty columns', () => {
    cleanup();

    const emptyTasks: Record<TaskStatus, Task[]> = {
      backlog: [],
      "in-progress": [],
      done: [],
    };
    render(
      <TaskBoard
        groupedTasks={emptyTasks}
        users={mockUsers}
        onStatusChange={mockOnStatusChange}
        onTaskClick={mockOnTaskClick}
      />,
    );

    const boards = getAllBoards();

    expect(boards["backlog"]).toHaveTextContent(/no tasks/i);
    expect(boards["in-progress"]).toHaveTextContent(/no tasks/i);
    expect(boards["done"]).toHaveTextContent(/no tasks/i);
  });

  it("moves task to new status on drop", () => {
    const card = screen.getByRole("article", { name: mockTasks[0].title });
    const doneColumn = screen.getByRole("region", { name: /done/i });

    // 1. dragstart — populates dataTransfer
    fireEvent.dragStart(card, {
      dataTransfer: { setData: vi.fn(), getData: vi.fn() },
    });

    // 2. dragover — must preventDefault so drop fires
    fireEvent.dragOver(doneColumn);

    // 3. drop — provide taskId manually since dataTransfer isn't real
    fireEvent.drop(doneColumn, {
      dataTransfer: { getData: () => mockTasks[0].id },
    });

    expect(mockOnStatusChange).toHaveBeenCalledWith(mockTasks[0].id, "done");
  });
});
