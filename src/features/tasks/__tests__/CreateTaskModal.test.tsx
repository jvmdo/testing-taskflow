import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "../../../test/test-utils";
import { Task, User } from "../../../types";
import { CreateTaskModal } from "../CreateTaskModal";
import { createTask } from "../tasksApi";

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

vi.mock("../tasksApi", () => ({
  createTask: vi.fn(() => new Promise(() => {})), // hangs forever
}));

describe("CreateTaskModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnClose.mockClear();

    render(
      <CreateTaskModal
        projectId="project46"
        onClose={mockOnClose}
        users={mockUsers}
      />,
    );
  });

  describe("rendering", () => {
    it("should render an empty form, buttons and no errors", () => {
      const form = screen
        .getByRole("button", { name: /create/i })
        .closest("form");

      expect(form).toHaveFormValues({
        title: "",
        description: "",
        status: "backlog",
        assignee: "",
        priority: "medium",
      });

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: /create/i }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole("button", { name: /cancel/i }),
      ).toBeInTheDocument();
    });
  });

  describe("create task", () => {
    it("should show validation error for empty title", async () => {
      const title = screen.getByRole("textbox", { name: /title/i });

      await userEvent.clear(title);
      await userEvent.click(screen.getByRole("button", { name: /create/i }));

      expect(title).toHaveAccessibleDescription(/.*title.*required/i);
      // expect(screen.getByRole("alert")).toHaveTextContent(/.*title.*required/i); // redundant
    });

    it("should show validation error for title too short", async () => {
      const title = screen.getByRole("textbox", { name: /title/i });

      await userEvent.clear(title);
      await userEvent.type(title, "sh");
      await userEvent.click(screen.getByRole("button", { name: /create/i }));

      expect(title).toHaveAccessibleDescription(/at least 3 char/i);
      // expect(screen.getByText(/at least 3 char/)).toBeInTheDocument(); // redundant
    });

    it("should show validation error for title too long", async () => {
      const title = screen.getByRole("textbox", { name: /title/i });
      const longString = "@".repeat(101);

      await userEvent.clear(title);
      await userEvent.type(title, longString);
      await userEvent.click(screen.getByRole("button", { name: /create/i }));

      expect(title).toHaveAccessibleDescription(/less than 100/i);
    });

    it("should show validation error for description too long", async () => {
      const title = screen.getByRole("textbox", { name: /title/i });
      const description = screen.getByRole("textbox", { name: /description/i });
      const longString = "@".repeat(501);

      await userEvent.clear(description);
      await userEvent.type(title, "title");
      await userEvent.type(description, longString);
      await userEvent.click(screen.getByRole("button", { name: /create/i }));

      expect(description).toHaveAccessibleDescription(/less than 500/i);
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

    it("should call createTask on create", async () => {
      const title = screen.getByRole("textbox", { name: /title/i });

      await userEvent.type(title, "A New Hope");
      await userEvent.click(screen.getByRole("button", { name: /create/i }));

      expect(createTask).toHaveBeenCalledExactlyOnceWith({
        title: "A New Hope",
        description: "",
        status: "backlog",
        assigneeId: null,
        priority: "medium",
        projectId: "project46",
      });
    });

    it("should disable button and show informative status while form is submitting", async () => {
      const title = screen.getByRole("textbox", { name: /title/i });

      await userEvent.type(title, "A New Hope");
      await userEvent.click(screen.getByRole("button", { name: /create/i }));

      expect(
        await screen.findByRole("button", { name: /creating/i }),
      ).toBeDisabled();
    });

    it("should maintain modal open when create fails", async () => {
      vi.mocked(createTask).mockRejectedValueOnce({ message: "sim" });

      const title = screen.getByRole("textbox", { name: /title/i });

      await userEvent.type(title, "A New Hope");
      await userEvent.click(screen.getByRole("button", { name: /create/i }));

      expect(await screen.findByRole("alert")).toHaveTextContent(/sim/i);
      expect(mockOnClose).not.toHaveBeenCalled();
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

    it("should call onClose after successful create", async () => {
      vi.mocked(createTask).mockResolvedValueOnce({ task: mockTask });

      const title = screen.getByRole("textbox", { name: /title/i });

      await userEvent.type(title, "A New Hope");
      await userEvent.click(screen.getByRole("button", { name: /create/i }));

      await waitFor(() => expect(mockOnClose).toHaveBeenCalledOnce());
    });
  });
});
