import App from "../../../App";
import { Layout } from "../../../components/Layout";
import { render, screen } from "../../../test/test-utils";
import { ProtectedRoute } from "../ProtectedRoute";

describe("ProtectedRoute", () => {
  it("should redirect unauthenticated users to login page", async () => {
    render(<App />, { initialEntries: ["/dashboard"] });

    expect(screen.getByText(/sign in to your account/i)).toBeInTheDocument();
  });

  it("should allow authenticated users to get to the dashboard", async () => {
    render(
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>,
      {
        authValue: {
          isAuthenticated: true,
        },
      },
    );

    expect(await screen.findByText(/dashboard/i)).toBeInTheDocument();
  });

  it("should display loading indicator while auth process executes", async () => {
    render(
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>,
      {
        authValue: {
          isLoading: true,
        },
      },
    );

    expect(
      screen.getByRole("status", { name: /loading page/i }),
    ).toBeInTheDocument();
  });
});
