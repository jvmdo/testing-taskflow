import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { tasks } from "../../../mocks/data";
import { API_DELAY } from "../../../mocks/handlers";
import { server } from "../../../mocks/server";
import {
  getAllBoards,
  renderProjectPage,
  screen,
  waitForElementToBeRemoved,
  within,
} from "../../../test/test-utils";

describe("ProjectPage", () => {
  it("should show loading indicator while fetching projects and tasks", async () => {
    renderProjectPage();

    expect(
      screen.getByRole("status", { name: /loading board/i }),
    ).toBeInTheDocument();
  });

  it("should show error message if either projects or tasks fetch fails", async () => {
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

  it("should show board with project cards", async () => {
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

  it("should create a new task and close the modal", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });
    await userEvent.click(screen.getByRole("button", { name: /add task/i }));

    const dialog = screen.getByRole("dialog", { name: /create new task/i });
    const modal = within(dialog);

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
    await waitForElementToBeRemoved(dialog);

    const taskCard = await screen.findByRole("article", {
      name: /just another star/i,
    });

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

    const boards = getAllBoards();

    expect(boards["backlog"]).toHaveTextContent(/no tasks/i);
    expect(boards["in-progress"]).toHaveTextContent(/responsive navigation/i);
    expect(boards["done"]).toHaveTextContent(/no tasks/i);
  });

  it("should filter tasks by assignee", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: /assignee/i }),
      "John Doe",
    );

    const boards = getAllBoards();

    expect(boards["backlog"]).toHaveTextContent(/no tasks/i);
    expect(boards["in-progress"]).toHaveTextContent(/responsive navigation/i);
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

    const boards = getAllBoards();

    expect(boards["backlog"]).not.toHaveTextContent(/no tasks/i);
    expect(boards["in-progress"]).not.toHaveTextContent(/no tasks/i);
    expect(boards["done"]).not.toHaveTextContent(/no tasks/i);
  });

  it("should filter tasks by their names", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    await userEvent.type(
      screen.getByRole("searchbox", { name: /search tasks/i }),
      "mockup",
    );

    const boards = getAllBoards();

    expect(boards["backlog"]).toHaveTextContent(/no tasks/i);
    expect(boards["in-progress"]).toHaveTextContent(/no tasks/i);
    expect(boards["done"]).toHaveTextContent(/mockup/i);
  });

  it("should delete a task, remove it from the board and close the modal", async () => {
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    const card = screen.getByRole("article", { name: /mockup/i });
    await userEvent.click(card);

    const dialog = screen.getByRole("dialog", { name: /edit task/i });
    const modal = within(dialog);

    await userEvent.click(modal.getByRole("button", { name: /delete/i }));
    await userEvent.click(modal.getByRole("button", { name: /confirm/i }));

    await waitForElementToBeRemoved(dialog);
    await waitForElementToBeRemoved(card);
  });

  it("should optimistically update task card content on the board", async () => {
    const user = userEvent.setup();
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    const card = screen.getByRole("article", { name: /mockup/i });
    await user.click(card);

    const dialog = screen.getByRole("dialog", { name: /edit task/i });
    const modal = within(dialog);

    await user.clear(modal.getByLabelText(/title/i));
    await user.type(modal.getByLabelText(/title/i), "New Title");
    await user.clear(modal.getByLabelText(/description/i));
    await user.type(modal.getByLabelText(/description/i), "New Desc");
    await user.selectOptions(
      modal.getByRole("combobox", { name: /priority/i }),
      "Low",
    );

    await user.click(modal.getByRole("button", { name: /save/i }));

    expect(card).toHaveTextContent(/New Title/i);
    expect(card).toHaveTextContent(/New Desc/i);
    expect(card).toHaveTextContent(/Low/i);

    // This waits for the async work (triggered by the mutation) to settle
    // Keep this line otherwise the next test fails because of test isolation failure
    // test pollution, async test leakage, dangling async, floating promises or similar shit
    await waitForElementToBeRemoved(dialog);
  });

  it("should update a task card content on the board", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("/api/projects/:projectId/tasks", async () => {
        await delay(API_DELAY);
        const updatedTasks = tasks.map((t) => {
          if (t.id !== tasks[0].id) {
            return t;
          } else {
            return { ...t, updatedAt: new Date(Date.now()).toISOString() };
          }
        });
        return HttpResponse.json({ tasks: updatedTasks });
      }),
    );
    renderProjectPage();

    await screen.findByRole("heading", { level: 1, name: /website redesign/i });

    const card = screen.getByRole("article", { name: /mockup/i });
    await user.click(card);

    const dialog = screen.getByRole("dialog", { name: /edit task/i });
    const modal = within(dialog);

    await user.selectOptions(
      modal.getByRole("combobox", { name: /priority/i }),
      "High",
    );
    await user.click(modal.getByRole("button", { name: /save/i }));

    expect(
      await within(card).findByText(/less than a minute ago/i),
    ).toBeInTheDocument();
  });
});
