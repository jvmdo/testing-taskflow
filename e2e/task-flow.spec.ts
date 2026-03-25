import { expect, test } from "@playwright/test";

test.describe("Task Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto("/login");
    await page.getByLabel(/email/i).fill("john@example.com");
    await page.getByLabel(/password/i).fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL("/dashboard");
  });

  test("should navigate to project and see task board", async ({ page }) => {
    await page.getByRole("link", { name: /website redesign/i }).click();

    await expect(page).toHaveURL(/\/project\/*./);
    await expect(
      page.getByRole("heading", { level: 1, name: /website/i }),
    ).toBeVisible();
    await expect(page.getByRole("region", { name: /backlog/i })).toBeVisible();
    await expect(page.getByRole("region", { name: /progress/i })).toBeVisible();
    await expect(page.getByRole("region", { name: /done/i })).toBeVisible();
  });

  test("should create a new task", async ({ page }) => {
    await page.getByRole("link", { name: /website redesign/i }).click();
    await page.getByRole("button", { name: /add task/i }).click();

    const modal = page.getByRole("dialog", { name: /create new task/i });

    await modal.getByLabel(/title/i).fill("No Control");
    await modal.getByLabel(/description/i).fill("Very very great song");
    await modal.getByLabel(/status/i).selectOption("in-progress");
    await modal.getByLabel(/assignee/i).selectOption("user-1");
    await modal.getByLabel(/priority/i).selectOption("high");
    await modal.getByRole("button", { name: /create task/i }).click();

    const newTask = page.getByRole("article", { name: /no control/i });

    await expect(newTask).toBeVisible();
    await expect(newTask).toHaveText(/great song/i);
    await expect(newTask).toHaveText(/high/i);
  });

  test("should edit an existing task", async ({ page }) => {
    await page.getByRole("link", { name: /website redesign/i }).click();

    const card = page.getByRole("article", { name: /unit tests/i });

    await card.click();

    const modal = page.getByRole("dialog", { name: /edit task/i });

    await modal.getByLabel(/status/i).selectOption("done");
    await modal.getByRole("button", { name: /save/i }).click();

    await expect(
      card.getByRole("heading", { name: /unit tests/i }),
    ).toBeVisible();
    await expect(page.getByRole("region", { name: /done/i })).toHaveText(
      /unit tests/,
    );
  });

  test("should filter tasks by search", async ({ page }) => {
    await page.getByRole("link", { name: /website redesign/i }).click();

    await page.getByPlaceholder(/search tasks/i).fill("pipeline");

    await expect(page.getByRole("region", { name: /backlog/i })).toHaveText(
      /pipeline/i,
    );
    await expect(page.getByRole("region", { name: /in progress/i })).toHaveText(
      /no tasks/i,
    );
    await expect(page.getByRole("region", { name: /done/i })).toHaveText(
      /no tasks/i,
    );

    await page.getByPlaceholder(/search tasks/i).clear();

    await expect(
      page.getByRole("region", { name: /in progress/i }),
    ).not.toHaveText(/no tasks/i);
    await expect(page.getByRole("region", { name: /done/i })).not.toHaveText(
      /no tasks/i,
    );
  });

  test("should filter tasks by status", async ({ page }) => {
    await page.getByRole("link", { name: /website redesign/i }).click();

    await page.getByLabel(/status/i).selectOption("done");

    await expect(page.getByRole("region", { name: /backlog/i })).toHaveText(
      /no tasks/i,
    );
    await expect(page.getByRole("region", { name: /in progress/i })).toHaveText(
      /no tasks/i,
    );
    await expect(page.getByRole("region", { name: /done/i })).toHaveText(
      /homepage/i,
    );

    await page.getByLabel(/status/i).selectOption("all");

    await expect(
      page.getByRole("region", { name: /in progress/i }),
    ).not.toHaveText(/no tasks/i);
    await expect(page.getByRole("region", { name: /backlog/i })).not.toHaveText(
      /no tasks/i,
    );
  });

  test("should filter tasks by assignee", async ({ page }) => {
    await page.getByRole("link", { name: /website redesign/i }).click();

    await page.getByLabel(/assignee/i).selectOption("user-1");

    await expect(page.getByRole("region", { name: /backlog/i })).toHaveText(
      /no tasks/i,
    );
    await expect(page.getByRole("region", { name: /in progress/i })).toHaveText(
      /responsive/i,
    );
    await expect(page.getByRole("region", { name: /done/i })).toHaveText(
      /no tasks/i,
    );

    await page.getByLabel(/assignee/i).selectOption(null);

    await expect(
      page.getByRole("region", { name: /in progress/i }),
    ).not.toHaveText(/no tasks/i);
    await expect(page.getByRole("region", { name: /done/i })).not.toHaveText(
      /no tasks/i,
    );
  });

  test("should clear all filters", async ({ page }) => {
    await page.getByRole("link", { name: /website redesign/i }).click();

    await page.getByPlaceholder(/search tasks/i).fill("pipeline");
    await page.getByLabel(/status/i).selectOption("done");
    await page.getByLabel(/assignee/i).selectOption("user-1");

    await page.getByRole("button", { name: /clear/i }).click();

    await expect(page.getByPlaceholder(/search tasks/i)).toBeEmpty();
    await expect(page.getByLabel(/status/i)).toHaveValue("all");
    await expect(page.getByLabel(/assignee/i)).toHaveValue("");
  });

  test("should drag and drop cards", async ({ page }) => {
    await page.getByRole("link", { name: /website redesign/i }).click();

    const card = page.getByRole("article", { name: /unit tests/i });
    const columnDone = page.getByRole("region", { name: /done/i });

    await card.dragTo(columnDone);

    await expect(columnDone).toHaveText(/unit tests/i);
    await expect(card).toHaveText(/less than a minute/i);
  });
});
