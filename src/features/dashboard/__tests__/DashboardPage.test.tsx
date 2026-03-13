import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { Route, Routes } from "react-router-dom";
import { server } from "../../../mocks/server";
import { getStatValue, render, screen, within } from "../../../test/test-utils";
import { ProjectPage } from "../../projects/ProjectPage";
import { DashboardPage } from "../DashboardPage";

describe("DashboardPage", () => {
  it("should display loading indicator while fetching projects", async () => {
    render(<DashboardPage />);

    expect(
      screen.getByRole("status", { name: /loading project/i }),
    ).toBeInTheDocument();
  });

  it("should display an error message when fetch projects fails", async () => {
    server.use(
      http.get("/api/projects", () => {
        return HttpResponse.json(
          { message: "Projects unavailable" },
          { status: 500 },
        );
      }),
    );
    render(<DashboardPage />);

    await screen.findByText(/failed to load projects/i);

    expect(screen.getByText(/projects unavailable/i)).toBeInTheDocument();
  });

  it("should display statistics", async () => {
    render(<DashboardPage />);

    // Wait for content appearance
    await screen.findByText(/statistics/i);

    const stats = [
      [/total projects/i, "3"],
      [/in progress/i, "2"],
      [/completed/i, "3"],
      [/backlog/i, "3"],
    ] as const;

    for (const [label, value] of stats) {
      expect(getStatValue(label)).toHaveTextContent(value);
    }
  });

  it("should display empty section when no projects are returned", async () => {
    server.use(
      http.get("/api/projects", () => {
        return HttpResponse.json({ projects: [] }, { status: 200 });
      }),
    );
    render(<DashboardPage />);

    await screen.findByText(/create your first project/i);

    expect(
      screen.getByRole("button", { name: /create project/i }),
    ).toBeInTheDocument();
  });

  it("should display a list of projects", async () => {
    render(<DashboardPage />);

    const heading = await screen.findByRole("heading", {
      level: 2,
      name: /your projects/i,
    });
    const section = heading.closest("section")!;

    expect(within(section).getByText(/website redesign/i)).toBeInTheDocument();
    expect(within(section).getByText(/mobile app/i)).toBeInTheDocument();
    expect(within(section).getByText(/api integration/i)).toBeInTheDocument();
    expect(
      within(section).queryByRole("button", { name: /create project/i }),
    ).not.toBeInTheDocument();
  });

  it("should navigate to project page when project card is clicked", async () => {
    render(
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/project/:id" element={<ProjectPage />} />
      </Routes>,
      {
        initialEntries: ["/dashboard"],
      },
    );

    const heading = await screen.findByRole("heading", {
      level: 2,
      name: /your projects/i,
    });

    const section = heading.closest("section")!;
    const link = within(section).getByRole("link", {
      name: /website redesign/i,
    });

    await userEvent.click(link);

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: /website redesign/i,
      }),
    ).toBeInTheDocument();
  });

  it("should open create project modal when new project button is clicked", async () => {
    render(<DashboardPage />);

    await screen.findByRole("heading", {
      level: 1,
      name: /welcome back/i,
    });

    await userEvent.click(screen.getByRole("button", { name: /new project/i }));

    expect(
      screen.getByRole("heading", { level: 2, name: /create new project/i }),
    ).toBeInTheDocument();
  });

  it("should create a project when new project form is submitted", async () => {
    render(<DashboardPage />);

    await screen.findByRole("heading", {
      level: 1,
      name: /welcome back/i,
    });

    await userEvent.click(screen.getByRole("button", { name: /new project/i }));
    await userEvent.type(screen.getByLabelText(/project name/i), "Project X");
    await userEvent.type(screen.getByLabelText(/description/i), "Great movie");
    await userEvent.click(
      screen.getByRole("button", { name: /create project/i }),
    );

    expect(
      await screen.findByRole("heading", { level: 3, name: /project x/i }),
    ).toBeInTheDocument();
  });

  it("should display user recent tasks", async () => {
    render(<DashboardPage />, { authValue: { isAuthenticated: true } });

    await screen.findByRole("heading", {
      level: 2,
      name: /your recent tasks/i,
    });

    expect(screen.getByText(/responsive navigation/i)).toBeInTheDocument();
    expect(screen.getByText(/app arch/i)).toBeInTheDocument();
  });
});
