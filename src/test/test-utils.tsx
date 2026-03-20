import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, RenderOptions, screen, within } from "@testing-library/react";
import { ReactElement } from "react";
import { BrowserRouter, MemoryRouter, Route, Routes } from "react-router-dom";
import {
  AuthContext,
  AuthContextType,
  AuthProvider,
} from "../features/auth/AuthContext";
import { ProjectPage } from "../features/projects/ProjectPage";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

const defaultAuthValue: AuthContextType = {
  user: {
    id: "user-1",
    email: "john@example.com",
    name: "John Doe",
    role: "admin",
  },
  isAuthenticated: false,
  isLoading: false,
  error: null,
  login: async () => {},
  logout: async () => {},
  signup: async () => {},
};

interface WrapperOptions {
  initialEntries?: string[];
  useMemoryRouter?: boolean;
  authValue?: Partial<AuthContextType>;
}

function createWrapper(options: WrapperOptions = {}) {
  const { initialEntries = ["/"], useMemoryRouter = true, authValue } = options;
  const queryClient = createTestQueryClient();

  return function Wrapper({ children }: { children: React.ReactNode }) {
    const Router = useMemoryRouter ? MemoryRouter : BrowserRouter;
    const routerProps = useMemoryRouter ? { initialEntries } : {};

    return (
      <QueryClientProvider client={queryClient}>
        <Router {...routerProps}>
          {authValue ? (
            <AuthContext.Provider value={{ ...defaultAuthValue, ...authValue }}>
              {children}
            </AuthContext.Provider>
          ) : (
            <AuthProvider>{children}</AuthProvider>
          )}
        </Router>
      </QueryClientProvider>
    );
  };
}

interface CustomRenderOptions
  extends Omit<RenderOptions, "wrapper">, WrapperOptions {}

function customRender(ui: ReactElement, options: CustomRenderOptions = {}) {
  const { initialEntries, useMemoryRouter, authValue, ...rtlOptions } = options;

  return render(ui, {
    wrapper: createWrapper({ initialEntries, useMemoryRouter, authValue }),
    ...rtlOptions,
  });
}

export * from "@testing-library/react";
export { createTestQueryClient, customRender as render };

/* 
  Render and query utilities
*/

export function getStatValue(label: RegExp) {
  const term = screen.getByText(label);
  const stat = term.closest("dl")!;
  return within(stat).getByText(/^\d+$/);
}

export function renderProjectPage() {
  return customRender(
    <Routes>
      <Route path="/project/:id" element={<ProjectPage />} />
    </Routes>,
    {
      initialEntries: ["/project/project-1"],
    },
  );
}

export function getBoards() {
  const boards: Record<string, HTMLElement | null> = {
    backlog: null,
    progress: null,
    done: null,
  };

  for (const name in boards) {
    boards[name] = screen
      .getByRole("heading", {
        level: 3,
        name: RegExp(name, "i"),
      })
      .closest("section");
  }

  return boards;
}

export function getAllBoards() {
  return {
    backlog: screen.getByRole("region", { name: /^backlog$/i }),
    "in-progress": screen.getByRole("region", { name: /^in progress$/i }),
    done: screen.getByRole("region", { name: /^done$/i }),
  };
}
