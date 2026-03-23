import userEvent from "@testing-library/user-event";
import { formatDistanceToNow } from "date-fns";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "../../../test/test-utils";
import { Task, User } from "../../../types";
import { TaskModal } from "../TaskModal";
import * as tasksApi from "../tasksApi";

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

const mockOnClose = vi.fn();

describe("TaskModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();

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

    it("should call updateTask function on submit", async () => {
      vi.spyOn(tasksApi, "updateTask").mockResolvedValue({ task: mockTask });
      const user = userEvent.setup();

      await user.selectOptions(
        screen.getByRole("combobox", { name: /status/i }),
        "In Progress",
      );
      await user.click(screen.getByRole("button", { name: /save/i }));

      expect(tasksApi.updateTask).toHaveBeenCalledExactlyOnceWith(mockTask.id, {
        title: mockTask.title,
        description: mockTask.description,
        status: "in-progress",
        assigneeId: mockTask.assigneeId,
        priority: mockTask.priority,
      });
    });

    it("should call onClose when save is successful", async () => {
      vi.spyOn(tasksApi, "updateTask").mockResolvedValue({ task: mockTask });
      const user = userEvent.setup();

      await user.selectOptions(
        screen.getByRole("combobox", { name: /status/i }),
        "In Progress",
      );
      await user.click(screen.getByRole("button", { name: /save/i }));

      expect(mockOnClose).toHaveBeenCalledOnce();
    });

    it("should disable save button while submitting", async () => {
      vi.spyOn(tasksApi, "updateTask").mockReturnValue(new Promise(() => {}));
      const user = userEvent.setup();

      await user.selectOptions(
        screen.getByRole("combobox", { name: /status/i }),
        "In Progress",
      );
      await user.click(screen.getByRole("button", { name: /save/i }));

      expect(
        await screen.findByRole("button", { name: /saving/i }),
      ).toBeDisabled();
    });

    it("should not call onClose when save fails", async () => {
      vi.spyOn(tasksApi, "updateTask").mockRejectedValue({ message: "Error" });
      const user = userEvent.setup();

      await user.selectOptions(
        screen.getByRole("combobox", { name: /status/i }),
        "In Progress",
      );
      await user.click(screen.getByRole("button", { name: /save/i }));

      expect(mockOnClose).not.toHaveBeenCalledOnce();
    });

    it("should server error message when save fails", async () => {
      vi.spyOn(tasksApi, "updateTask").mockRejectedValue({ message: "Error" });
      const user = userEvent.setup();

      await user.selectOptions(
        screen.getByRole("combobox", { name: /status/i }),
        "In Progress",
      );
      await user.click(screen.getByRole("button", { name: /save/i }));

      expect(await screen.findByRole("alert")).toHaveTextContent(/error/i);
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

    it("should call deleteTask function when delete is requested", async () => {
      vi.spyOn(tasksApi, "deleteTask").mockResolvedValue({ success: true });
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: /delete/i }));
      await user.click(screen.getByRole("button", { name: /confirm/i }));

      expect(tasksApi.deleteTask).toHaveBeenCalledExactlyOnceWith(mockTask.id);
    });

    it("should call onClose if delete is successful", async () => {
      vi.spyOn(tasksApi, "deleteTask").mockResolvedValue({ success: true });
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: /delete/i }));
      await user.click(screen.getByRole("button", { name: /confirm/i }));

      expect(mockOnClose).toHaveBeenCalledOnce();
    });

    it("should not call onClose if delete fails", async () => {
      vi.spyOn(tasksApi, "deleteTask").mockRejectedValue({ success: false });
      const user = userEvent.setup();

      await user.click(screen.getByRole("button", { name: /delete/i }));
      await user.click(screen.getByRole("button", { name: /confirm/i }));

      expect(mockOnClose).not.toHaveBeenCalledOnce();
    });
  });
});
