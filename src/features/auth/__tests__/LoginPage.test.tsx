/**
 * Integration Tests for LoginPage Component
 *
 * Students: Implement tests for the login form behavior.
 * These tests use MSW to mock API responses.
 *
 * Key concepts:
 * - Testing form validation
 * - Testing async form submission
 * - Testing error handling
 * - Testing navigation/redirects
 *
 * Run tests: npm test
 */

import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import App from "../../../App";
import { server } from "../../../mocks/server";
import { render, screen } from "../../../test/test-utils";
import { LoginPage } from "../LoginPage";

beforeAll(() => {
  server.listen();
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

describe("LoginPage", () => {
  it("should render login form", () => {
    render(<LoginPage />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("should show validation errors for empty submission", async () => {
    render(<LoginPage />);

    await userEvent.click(screen.getByRole("button"));

    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it("should show validation error for invalid email", async () => {
    render(<LoginPage />);

    await userEvent.type(screen.getByLabelText(/email/i), "invalid@email");
    await userEvent.click(screen.getByRole("button"));

    expect(screen.getByText(/invalid email format/i)).toBeInTheDocument();
  });

  it("should show API error for wrong credentials", async () => {
    render(<LoginPage />);

    await userEvent.type(screen.getByLabelText(/email/i), "john@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "123");
    await userEvent.click(screen.getByRole("button"));

    await screen.findByRole("alert");

    expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument();
  });

  it("should redirect on successful login", async () => {
    render(<App />, { initialEntries: ["/login"] });

    await userEvent.type(screen.getByLabelText(/email/i), "john@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /welcome back, john doe/i,
      }),
    ).toBeInTheDocument();
  });

  it("should disable submit button while submitting", async () => {
    render(<LoginPage />);

    await userEvent.type(screen.getByLabelText(/email/i), "john@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(screen.getByRole("button", { name: /signing in/i })).toBeDisabled();
  });

  it("should have link to signup page", () => {
    render(<LoginPage />);

    expect(screen.getByRole("link", { name: /sign up/i })).toBeInTheDocument();
  });
});

describe("LoginPage - Network Errors", () => {
  it("should handle network failure gracefully", async () => {
    server.use(http.post("/api/auth/login", () => HttpResponse.error()));
    render(<LoginPage />);

    await userEvent.type(screen.getByLabelText(/email/i), "john@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await screen.findByRole("alert");

    expect(screen.getByRole("alert")).toHaveTextContent(/failed to fetch/i);
  });

  it("should handle server 500 error", async () => {
    server.use(
      http.post("/api/auth/login", () =>
        HttpResponse.json({ message: "Unexpected Error" }, { status: 500 }),
      ),
    );
    render(<LoginPage />);

    await userEvent.type(screen.getByLabelText(/email/i), "john@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "password123");
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await screen.findByRole("alert");

    expect(screen.getByRole("alert")).toHaveTextContent(/unexpected error/i);
  });
});
