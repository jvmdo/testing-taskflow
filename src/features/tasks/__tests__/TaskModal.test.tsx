/**
 * Integration Tests for TaskModal Component
 *
 * Students: Implement tests for the task editing modal.
 * Focus on form interactions, validation, and API updates.
 *
 * Key concepts:
 * - Testing modal open/close behavior
 * - Testing form state management
 * - Testing optimistic updates
 * - Testing delete confirmation
 *
 * Run tests: npm test
 */

import userEvent from "@testing-library/user-event";
import { formatDistanceToNow } from "date-fns";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "../../../test/test-utils";
import { Task, User } from "../../../types";
import { TaskModal } from "../TaskModal";

const mockTask: Task = {
  id: "task-1",
  title: "Test Task",
  description: "Test description",
  status: "backlog",
  assigneeId: "user-1",
  projectId: "project-1",
  priority: "medium",
  createdAt: "2026-01-15T10:00:00Z",
  updatedAt: "2026-01-18T15:00:00Z",
};

const mockUsers: User[] = [
  { id: "user-1", email: "john@example.com", name: "John Doe", role: "admin" },
  {
    id: "user-2",
    email: "jane@example.com",
    name: "Jane Smith",
    role: "member",
  },
];

describe("TaskModal", () => {
  const mockOnClose = vi.fn();
  const mockUpdate = vi.hoisted(() => vi.fn());
  const mockDelete = vi.hoisted(() => vi.fn());

  vi.mock("../useTasks", async () => {
    const originalModule = await vi.importActual("../useTasks.ts");
    return {
      ...originalModule,
      useUpdateTask: () => ({
        mutateAsync: mockUpdate,
      }),
      useDeleteTask: () => ({
        mutateAsync: mockDelete,
      }),
    };
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdate.mockClear();

    render(
      <TaskModal task={mockTask} onClose={mockOnClose} users={mockUsers} />,
    );
  });

  describe("rendering", () => {
    it("should render modal with task data", () => {
      const form = screen.getByLabelText(/title/i).closest("form");

      expect(form).toHaveFormValues({
        title: mockTask.title,
        description: mockTask.description,
        status: mockTask.status,
        assignee: mockTask.assigneeId,
        priority: mockTask.priority,
      });
    });

    it("should show created and updated timestamps", () => {
      const pairs = [
        { label: /created/i, value: mockTask.createdAt },
        { label: /last updated/i, value: mockTask.updatedAt },
      ];

      pairs.forEach(({ label, value }) => {
        const term = screen.getByText(label);
        expect(term.nextElementSibling).toHaveTextContent(
          formatDistanceToNow(new Date(value), { addSuffix: true }),
        );
      });
    });
  });

  describe("closing", () => {
    // TODO: Integration counterpart should assert it disappears
    it("should call onClose when X button is clicked", async () => {
      await userEvent.click(screen.getByRole("button", { name: /close/i }));
      expect(mockOnClose).toHaveBeenCalledOnce();
    });

    it("should call onClose when Escape key is pressed", async () => {
      await userEvent.keyboard("{escape}");
      expect(mockOnClose).toHaveBeenCalledOnce();
    });

    it("should call onClose when Cancel button is clicked", async () => {
      await userEvent.click(screen.getByRole("button", { name: /cancel/i }));
      expect(mockOnClose).toHaveBeenCalledOnce();
    });
  });

  describe("save changes", () => {
    it("should disable Save button when no changes made", () => {
      expect(screen.getByRole("button", { name: /save/i })).toBeDisabled();
    });

    it("should enable Save button when changes are made", async () => {
      await userEvent.type(
        screen.getByRole("textbox", { name: /title/i }),
        "JUMPING DOUBLE FROM COLD!",
      );

      expect(screen.getByRole("button", { name: /save/i })).toBeEnabled();
    });

    it("should show validation error for empty title", async () => {
      const title = screen.getByRole("textbox", { name: /title/i });

      await userEvent.clear(title);
      await userEvent.click(screen.getByRole("button", { name: /save/i }));

      expect(title).toHaveAccessibleDescription();
      expect(screen.getByText(/.*title.*required/i)).toBeInTheDocument();
    });

    it("should show validation error for title too short", async () => {
      const title = screen.getByRole("textbox", { name: /title/i });

      await userEvent.clear(title);
      await userEvent.type(title, "sh");
      await userEvent.click(screen.getByRole("button", { name: /save/i }));

      expect(title).toHaveAccessibleDescription();
      expect(screen.getByText(/at least 3 char/i)).toBeInTheDocument();
    });

    // TODO:  The integration counter part should assert the card's new content
    it("should call the mutation function on save", async () => {
      const user = userEvent.setup();

      await user.selectOptions(
        screen.getByRole("combobox", { name: /status/i }),
        "In Progress",
      );
      await user.click(screen.getByRole("button", { name: /save/i }));

      expect(mockUpdate).toHaveBeenCalledExactlyOnceWith({
        id: mockTask.id,
        input: {
          title: mockTask.title,
          description: mockTask.description,
          status: "in-progress",
          assigneeId: mockTask.assigneeId,
          priority: mockTask.priority,
        },
      });
    });

    it("should change task status", async () => {
      const user = userEvent.setup();
      await user.selectOptions(
        screen.getByRole("combobox", { name: /status/i }),
        "In Progress",
      );
      expect(screen.getByRole("combobox", { name: /status/i })).toHaveValue(
        "in-progress",
      );
    });

    it("should change task assignee", async () => {
      const user = userEvent.setup();

      await user.selectOptions(
        screen.getByRole("combobox", { name: /assignee/i }),
        mockUsers[1].name,
      );

      expect(screen.getByRole("combobox", { name: /assignee/i })).toHaveValue(
        mockUsers[1].id,
      );
    });

    it("should change task priority", async () => {
      const user = userEvent.setup();

      await user.selectOptions(
        screen.getByRole("combobox", { name: /priority/i }),
        "Low",
      );

      expect(screen.getByRole("combobox", { name: /priority/i })).toHaveValue(
        "low",
      );
    });
  });

  describe("delete", () => {
    it("should show delete button", () => {
      expect(
        screen.getByRole("button", { name: /delete/i }),
      ).toBeInTheDocument();
    });

    it("should require confirmation before deleting", async () => {
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: /delete/i }));

      expect(
        screen.getByRole("button", { name: /confirm/i }),
      ).toBeInTheDocument();
    });

    // TODO: Integration counterpart should assert API called, modal close and card removed
    it("should call deleteTask on deletion confirmation", async () => {
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: /delete/i }));
      await user.click(screen.getByRole("button", { name: /confirm/i }));

      expect(mockDelete).toHaveBeenCalledOnce();
    });

    it("should close modal after successful delete", async () => {
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: /delete/i }));
      await user.click(screen.getByRole("button", { name: /confirm/i }));

      expect(mockOnClose).toHaveBeenCalledOnce();
    });
  });
});
