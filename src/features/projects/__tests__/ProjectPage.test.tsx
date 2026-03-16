import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server } from "../../../mocks/server";
import {
  getBoards,
  renderProjectPage,
  screen,
  waitForElementToBeRemoved,
  within,
} from "../../../test/test-utils";

describe("ProjectPage", () => {
  it("should render display loading indicator while fetching projects and tasks", async () => {
    renderProjectPage();

    expect(
      screen.getByRole("status", { name: /loading board/i }),
    ).toBeInTheDocument();
  });

  it("should render display error message if either projects or tasks fetch fails", async () => {
    server.use(
      http.get("/api/projects/*", () => {
        return HttpResponse.json(null, { status: 404 });
      }),
    );
    renderProjectPage();

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /failed to load project/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByText(/project not found/i)).toBeInTheDocument();
  });

  it("should render board with project cards", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    const labels = ["backlog", "in progress", "done"];
    const tasks = ["set up ci/cd", "unit tests", "responsive nav", "mockup"];

    for (const label of labels) {
      expect(
        screen.getByRole("heading", { level: 3, name: new RegExp(label, "i") }),
      ).toBeInTheDocument();
    }

    for (const task of tasks) {
      expect(
        screen.getByRole("heading", { level: 4, name: new RegExp(task, "i") }),
      ).toBeInTheDocument();
    }
  });

  it("should create new tasks, assign to user and render them in backlog", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });
    await userEvent.click(screen.getByRole("button", { name: /add task/i }));

    const modal = within(screen.getByTestId("create-task-modal"));

    screen.debug();

    await userEvent.type(modal.getByLabelText(/title/i), "just another star");
    await userEvent.type(modal.getByLabelText(/description/i), "great song");
    await userEvent.selectOptions(
      modal.getByRole("combobox", { name: /status/i }),
      "backlog",
    );
    await userEvent.selectOptions(
      modal.getByRole("combobox", { name: /assignee/i }),
      "John Doe",
    );
    await userEvent.selectOptions(
      modal.getByRole("combobox", { name: /priority/i }),
      "High",
    );
    await userEvent.click(modal.getByRole("button", { name: /create task/i }));

    const taskTitle = await screen.findByRole("heading", {
      level: 4,
      name: /just another star/i,
    });
    const taskCard = taskTitle.closest("article");

    expect(taskCard).toHaveTextContent(/high/i);
    expect(taskCard).toHaveTextContent(/john doe/i);
    expect(taskCard).toHaveTextContent(/great song/i);
  });

  it("should filter tasks by status", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: /status/i }),
      "in-progress",
    );

    const boards = getBoards();

    expect(boards["backlog"]).toHaveTextContent(/no tasks/i);
    expect(boards["progress"]).toHaveTextContent(/responsive navigation/i);
    expect(boards["done"]).toHaveTextContent(/no tasks/i);
  });

  it("should filter tasks by assignee", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: /assignee/i }),
      "John Doe",
    );

    const boards = getBoards();

    expect(boards["backlog"]).toHaveTextContent(/no tasks/i);
    expect(boards["progress"]).toHaveTextContent(/responsive navigation/i);
    expect(boards["done"]).toHaveTextContent(/no tasks/i);
  });

  it("should clear all filters", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: /status/i }),
      "backlog",
    );

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: /assignee/i }),
      "John Doe",
    );

    await userEvent.click(screen.getByRole("button", { name: /clear/i }));

    const boards = getBoards();

    expect(boards["backlog"]).not.toHaveTextContent(/no tasks/i);
    expect(boards["progress"]).not.toHaveTextContent(/no tasks/i);
    expect(boards["done"]).not.toHaveTextContent(/no tasks/i);
  });

  it("should filter tasks by their names", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    await userEvent.type(
      screen.getByRole("searchbox", { name: /search tasks/i }),
      "mockup",
    );

    const boards = getBoards();

    expect(boards["backlog"]).toHaveTextContent(/no tasks/i);
    expect(boards["progress"]).toHaveTextContent(/no tasks/i);
    expect(boards["done"]).toHaveTextContent(/mockup/i);
  });

  it("should remove deleted tasks from the board", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    const task = screen.getByRole("heading", { level: 4, name: /mockup/i });
    await userEvent.click(task);

    const modal = within(screen.getByRole("dialog"));
    await userEvent.click(modal.getByRole("button", { name: /delete/i }));
    await userEvent.click(modal.getByRole("button", { name: /confirm/i }));

    await waitForElementToBeRemoved(task);
  });

  it("should validate task title when creating a task", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });
    await userEvent.click(screen.getByRole("button", { name: /add task/i }));

    const dialog = screen.getByRole("dialog");
    const modal = within(dialog);
    const create = modal.getByRole("button", { name: /create/i });
    const title = modal.getByRole("textbox", { name: /title/i });

    await userEvent.click(create);

    expect(title).toBeInvalid();
    expect(title).toHaveAccessibleDescription(/title is required/i);

    await userEvent.type(title, "sh");
    await userEvent.click(create);

    expect(title).toBeInvalid();
    expect(title).toHaveAccessibleDescription(/at least 3 char/i);

    await userEvent.clear(title);
    await userEvent.type(title, "sheeesh");
    await userEvent.click(create);

    expect(title).toBeValid();
    expect(title).not.toHaveAccessibleDescription();
    await waitForElementToBeRemoved(dialog);
  });

  it("should update a task in the board", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    await userEvent.click(
      screen.getByRole("heading", {
        level: 4,
        name: /mockup/i,
      }),
    );

    const modal = within(screen.getByRole("dialog"));
    await userEvent.type(modal.getByLabelText(/title/i), "nice test");
    await userEvent.type(modal.getByLabelText(/description/i), "thank you bro");
    await userEvent.selectOptions(
      modal.getByRole("combobox", { name: /priority/i }),
      "Low",
    );
    await userEvent.click(modal.getByRole("button", { name: /save/i }));

    const boards = getBoards();

    expect(
      await within(boards["done"]!).findByRole("heading", {
        level: 4,
        name: /nice test/i,
      }),
    ).toBeInTheDocument();
    expect(boards["done"]).toHaveTextContent(/thank you/i);
    expect(boards["done"]).toHaveTextContent("Low");
  });
});
