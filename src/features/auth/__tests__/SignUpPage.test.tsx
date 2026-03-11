import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import App from "../../../App";
import { server } from "../../../mocks/server";
import { render, screen } from "../../../test/test-utils";
import { SignupPage } from "../SignupPage";

beforeAll(() => {
  server.listen();
});

afterEach(() => {
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});

describe("SignUpPage", () => {
  beforeEach(() => {
    server.resetHandlers();
  });

  it("should render sign up form", () => {
    render(<SignupPage />);

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /create/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /sign in/i })).toBeInTheDocument();
  });

  it("should redirect to dashboard if account is created", async () => {
    render(<App />, { initialEntries: ["/signup"] });

    await userEvent.type(screen.getByLabelText(/name/i), "Giggle Jr.");
    await userEvent.type(screen.getByLabelText(/email/i), "giggle@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "classified");
    await userEvent.click(screen.getByRole("button"));

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /welcome back, giggle jr/i,
      }),
    ).toBeInTheDocument();
  });

  it("should disabled submit button while processing", async () => {
    render(<SignupPage />);

    await userEvent.type(screen.getByLabelText(/name/i), "Giggle Jr.");
    await userEvent.type(screen.getByLabelText(/email/i), "giggle@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "classified");
    await userEvent.click(screen.getByRole("button"));

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("should show validation error for empty submission", async () => {
    render(<SignupPage />);

    await userEvent.click(screen.getByRole("button"));

    expect(screen.getByLabelText(/name/i)).toBeInvalid();
    expect(screen.getByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInvalid();
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInvalid();
    expect(screen.getByText(/password is required/i)).toBeInTheDocument();
  });

  it("should display password length error if entered value is too short", async () => {
    render(<SignupPage />);

    await userEvent.type(screen.getByLabelText(/name/i), "Giggle Jr.");
    await userEvent.type(screen.getByLabelText(/email/i), "giggle@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "short");
    await userEvent.click(screen.getByRole("button"));

    expect(screen.getByLabelText(/name/i)).toBeValid();
    expect(screen.queryByText(/name is required/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeValid();
    expect(screen.queryByText(/email is required/i)).not.toBeInTheDocument();

    expect(screen.getByLabelText(/password/i)).toBeInvalid();
    expect(
      screen.getByText(/password must be at least 6 characters/i),
    ).toBeInTheDocument();
  });

  it("should display error message if submitted email already exists", async () => {
    server.use(
      http.post("/api/auth/signup", () => {
        return HttpResponse.json(
          { message: "Email already exists" },
          { status: 400 },
        );
      }),
    );
    render(<SignupPage />);

    await userEvent.type(screen.getByLabelText(/name/i), "Giggle Jr.");
    await userEvent.type(screen.getByLabelText(/email/i), "giggle@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "classified");
    await userEvent.click(
      screen.getByRole("button", { name: /create account/i }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /email already exists/i,
    );
  });
});

describe("SignUpPage - Network errors", () => {
  it("should handle server errors gracefully", async () => {
    server.use(
      http.post("/api/auth/signup", () => {
        return HttpResponse.json(
          { message: "Internal server error" },
          { status: 500 },
        );
      }),
    );
    render(<SignupPage />);

    await userEvent.type(screen.getByLabelText(/name/i), "Giggle Jr.");
    await userEvent.type(screen.getByLabelText(/email/i), "giggle@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "classified");
    await userEvent.click(
      screen.getByRole("button", { name: /create account/i }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /internal server error/i,
    );
  });

  it("should handle network errors gracefully", async () => {
    server.use(
      http.post("/api/auth/signup", () => {
        return HttpResponse.error();
      }),
    );
    render(<SignupPage />);

    await userEvent.type(screen.getByLabelText(/name/i), "Giggle Jr.");
    await userEvent.type(screen.getByLabelText(/email/i), "giggle@example.com");
    await userEvent.type(screen.getByLabelText(/password/i), "classified");
    await userEvent.click(
      screen.getByRole("button", { name: /create account/i }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /failed to fetch/i,
    );
  });
});
