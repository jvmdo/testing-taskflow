import { expect, test } from "@playwright/test";

test.describe("Authentication | Sign in", () => {
  test("should redirect to login when not authenticated", async ({ page }) => {
    await page.goto("/dashboard");

    await expect(page).toHaveURL("/login");
  });

  test("should show login form with all required fields", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByLabel(/email/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /sign up/i })).toBeVisible();
  });

  test("should show validation errors for empty form", async ({ page }) => {
    await page.goto("/login");

    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page.getByLabel(/email/i)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(page.getByText(/email is required/i)).toBeVisible();
    await expect(page.getByLabel(/password/i)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(page.getByText(/password is required/i)).toBeVisible();
  });

  test("should show error for invalid credentials", async ({ page }) => {
    await page.goto("/login");

    await page.getByLabel(/email/i).fill("john@example.com");
    await page.getByLabel(/password/i).fill("wrong123");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page.getByRole("alert")).toContainText(
      /invalid email or password/i,
    );
  });

  test("should login successfully and redirect to dashboard", async ({
    page,
  }) => {
    await page.goto("/login");

    await page.getByLabel(/email/i).fill("john@example.com");
    await page.getByLabel(/password/i).fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL("/dashboard");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /welcome back, john doe/i,
    );
  });

  test("should navigate from login to signup", async ({ page }) => {
    await page.goto("/login");

    await page.getByRole("link", { name: /sign up/i }).click();

    await expect(page).toHaveURL("/signup");
    await expect(
      page.getByRole("heading", { name: /create an account/i }),
    ).toBeVisible();
  });

  test("should logout successfully", async ({ page }) => {
    // Login first
    await page.goto("/login");
    await page.getByLabel(/email/i).fill("john@example.com");
    await page.getByLabel(/password/i).fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    // Logout
    await page.getByRole("button", { name: /logout/i }).click();

    await expect(page).toHaveURL("/login");
  });
});
