import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, RenderOptions } from "@testing-library/react";
import { ReactElement } from "react";
import { BrowserRouter, MemoryRouter } from "react-router-dom";
import {
  AuthContext,
  AuthContextType,
  AuthProvider,
} from "../features/auth/AuthContext";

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
  user: null,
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
