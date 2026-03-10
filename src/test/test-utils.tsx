import { ReactElement } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '../features/auth/AuthContext'

interface WrapperOptions {
  initialEntries?: string[]
  useMemoryRouter?: boolean
}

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
  })
}

function createWrapper(options: WrapperOptions = {}) {
  const { initialEntries = ['/'], useMemoryRouter = true } = options
  const queryClient = createTestQueryClient()

  return function Wrapper({ children }: { children: React.ReactNode }) {
    const Router = useMemoryRouter ? MemoryRouter : BrowserRouter
    const routerProps = useMemoryRouter ? { initialEntries } : {}

    return (
      <QueryClientProvider client={queryClient}>
        <Router {...routerProps}>
          <AuthProvider>{children}</AuthProvider>
        </Router>
      </QueryClientProvider>
    )
  }
}

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: string[]
  useMemoryRouter?: boolean
}

function customRender(
  ui: ReactElement,
  options: CustomRenderOptions = {}
) {
  const { initialEntries, useMemoryRouter, ...renderOptions } = options
  return render(ui, {
    wrapper: createWrapper({ initialEntries, useMemoryRouter }),
    ...renderOptions,
  })
}

export * from '@testing-library/react'
export { customRender as render, createTestQueryClient }
