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

test.describe("Authentication | Sign up", () => {
  test("redirects user to the dashboard if account is created", async ({
    page,
  }) => {
    await page.goto("/signup");

    await page.getByLabel(/name/i).fill("Jack Shepard");
    await page.getByLabel(/email/i).fill("jack@gmail.com");
    await page.getByLabel(/password/i).fill("losttop100");
    await page.getByRole("button", { name: /create account/i }).click();

    await expect(page).toHaveURL("/dashboard");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /welcome back, jack/i,
    );
  });
});

test.describe("Authentication | Session", () => {
  test("session survives page reload", async ({ page }) => {
    // Performs login first
    await page.goto("/login");
    await page.getByLabel(/email/i).fill("john@example.com");
    await page.getByLabel(/password/i).fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    // Wait for page to load correctly, otherwise race condition
    await expect(page).toHaveURL("/dashboard");

    // Then reload
    await page.reload();

    await expect(page).toHaveURL("/dashboard");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /welcome back, john doe/i,
    );
  });

  test("session is destroyed after logout", async ({ page }) => {
    // Performs login first
    await page.goto("/login");
    await page.getByLabel(/email/i).fill("john@example.com");
    await page.getByLabel(/password/i).fill("password123");
    await page.getByRole("button", { name: /sign in/i }).click();

    // Then logout
    await page.getByRole("button", { name: /logout/i }).click();
    await expect(page).toHaveURL("/login");

    // Try to access the dashboard
    await page.goto("/dashboard");

    await expect(page).toHaveURL("/login");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      /welcome back/i,
    );
  });
});
