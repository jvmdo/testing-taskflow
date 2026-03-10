# Testing Guide: Building Confidence Through Behavior Testing

This guide complements [AGENTS.md](AGENTS.md) by translating testing philosophy into practical decisions **for this specific codebase**. Use it as your companion while writing tests for the SaaS application.

**Core principle**: Test observable behavior, not implementation. If a test breaks during an internal refactor but the feature still works, the test isn't valuable.

---

## 1. Quick Start: What Should I Test?

Use this decision tree to pick the right testing layer for your scenario.

```mermaid
flowchart TD

A["Is it isolated logic?
(math, sorting, validation, formatting, helpers)"]

A -->|Yes| B["UNIT TEST (Vitest)
• Fast and focused
• No UI setup
• Example: authUtils.ts, taskUtils.ts
• Location: src/features/[feature]/__tests__/"]

A -->|No| C["Is this a critical user journey that must work end-to-end?
(authentication, multi-step flows, major features)"]

C -->|Yes| D["E2E TEST (Playwright)
• Real browser
• Real backend (dev server)
• Example: auth.spec.ts, task-flow.spec.ts
• Location: e2e/
• Slower but highest confidence"]

C -->|No| E["Does this behavior involve UI + state + API interaction?
(forms, API calls, routing, state updates)"]

E -->|Yes| F["INTEGRATION TEST
(Vitest + React Testing Library + MSW)
• Tests realistic behavior
• Example: LoginPage, TaskBoard, TaskModal
• Location: src/features/[feature]/__tests__/
• Most valuable layer for frontend"]

E -->|No| G["Consider NOT testing
(Not all code needs tests)"]
```

**Trade-offs:**

| Layer | Speed | Confidence | Setup | Brittleness | Ideal For |
|-------|-------|-----------|-------|-------------|-----------|
| **Unit** | ⚡ Very fast | 🟡 Low | None | Low | Isolated logic |
| **Integration** | 🟡 Moderate | 🟢 High | Medium | Low | Component behavior |
| **E2E** | 🔴 Slow | 🟢 Very high | Complex | Medium | User journeys |

---

## 2. Testing by Feature

Each feature section shows **what to test**, **how to spot it**, and **where to write it**.

### 2.1 Authentication (`src/features/auth/`)

#### What to Test

- ✅ **Login flow**: User enters credentials → API called → navigation triggered
- ✅ **Signup flow**: Form validation → account created → redirect
- ✅ **Protected routes**: Unauthenticated users can't access protected pages
- ✅ **Error handling**: Invalid credentials, network errors, validation failures
- ✅ **Session persistence**: Auth state preserved across page reload
- ✅ **Logout**: User session cleared, redirected to login

#### How to Spot What Needs Tests

| Observable Behavior | Test Type | Example |
|-------------------|-----------|---------|
| Validation error appears when form submitted empty | Integration | `LoginPage.test.tsx` ← Reference template |
| Button disabled until form is valid | Integration (or skip—implementation detail) | Compare: test the behavior, not "disabled" state |
| API called with correct payload after submit | Integration | Mock API, verify called with right data |
| User navigated to dashboard after successful login | Integration | Assert URL changed via react-router |
| Error message shows when login fails | Integration | Override MSW handler to return error |
| "Remember me" checkbox persists preference | E2E or Integration | Check localStorage/context after logout |

#### Where to Write Tests

```
src/features/auth/
├── __tests__/
│   ├── LoginPage.test.tsx         ← Integration test template
│   ├── SignupPage.test.tsx        ← Your turn: integration
│   ├── authUtils.test.ts          ← Unit test template
│   └── ProtectedRoute.test.tsx    ← Integration: route protection
├── LoginPage.tsx
├── SignupPage.tsx
├── authUtils.ts
├── AuthContext.tsx
└── ProtectedRoute.tsx
```

#### Testing Layers Breakdown

**Unit Tests** (`authUtils.test.ts`)

```
✓ emailValidator(email) returns true for valid emails
✓ emailValidator(email) returns false for invalid emails
✓ passwordValidator(password) enforces min length
✓ parseAuthError(errorCode) returns user-friendly message
```

**Integration Tests** (`LoginPage.test.tsx`)

```
✓ Form renders with email and password fields
✓ Submit button disabled until both fields filled
✓ Submitting form calls login API endpoint
✓ Loading spinner shows while request in flight
✓ Success redirects to /dashboard
✓ Error message displays on 401 response
✓ Clicking signup link navigates to /signup
```

**E2E Tests** (`e2e/auth.spec.ts`)

```
✓ Complete login flow: visit page → enter creds → verify dashboard
✓ Complete signup flow: register new user → auto-login → dashboard
✓ Protected route: visit /dashboard without login → redirect to /login
✓ Session survives page reload
```

#### Reference Example

See [src/features/auth/**tests**/LoginPage.test.tsx](src/features/auth/__tests__/LoginPage.test.tsx) for integration test template with TODOs.

#### Common Pitfalls

❌ **Don't test**: Implementation details like "AuthContext.Provider exists"  
❌ **Don't test**: Button disabled state (symptom, not behavior)  
❌ **Don't mock**: React Router (keep real navigation logic)  
✅ **Do test**: User-visible outcomes (redirects, error messages, form state)

---

### 2.2 Projects (`src/features/projects/`)

**Status**: Undercovered—excellent candidate for adding new tests.

#### What to Test

- ✅ **List projects**: Projects load from API and render in table/list
- ✅ **Create project**: Form submission → API called → list updated
- ✅ **View project details**: Click project → navigate to detail page
- ✅ **Project filtering/searching**: Filter by status, search by name (if applicable)
- ✅ **Error states**: Handle API failures gracefully
- ✅ **Empty state**: Show message when no projects exist

#### How to Spot What Needs Tests

| Observable Behavior | Test Type | Notes |
|-------------------|-----------|-------|
| Projects API called on page load | Integration | Render component, verify spinner appears, then data |
| Project list renders with correct data | Integration | Check each project name, status visible |
| Clicking project navigates to detail page | Integration/E2E | React Router integration |
| Create project button opens form | Integration | Modal or drawer appears |
| Form submission creates project & updates list | Integration | Override MSW handler, verify list refreshes |
| Error message on failed API call | Integration | MSW returns error, verify user sees message |
| Empty state shown when no projects | Integration | Mock empty array from API |

#### Where to Write Tests

```
src/features/projects/
├── __tests__/
│   ├── ProjectPage.test.tsx       ← Integration: list & navigation
│   ├── ProjectDetail.test.tsx     ← Integration: detail view (if exists)
│   └── projectsApi.test.ts        ← Unit: API wrapper functions
├── ProjectPage.tsx
├── projectsApi.ts
└── useProjects.ts                 ← Custom hook worth testing
```

#### Testing Layers Breakdown

**Unit Tests** (`projectsApi.test.ts`)

```
✓ fetchProjects() makes GET request to /api/projects
✓ createProject(data) makes POST request with payload
✓ Project validation: name required, description optional
✓ Error parsing returns user-friendly messages
```

**Integration Tests** (`ProjectPage.test.tsx`)

```
✓ Page loads, shows spinner, then displays projects
✓ Project card shows name, status, and date
✓ Clicking project navigates to detail page
✓ "Create Project" button opens form modal
✓ Submitting form creates project and refreshes list
✓ Error toast shown on API failure
✓ Empty state message when no projects
```

**E2E Tests** (`e2e/project.spec.ts`)

```
✓ Navigate to projects → see list
✓ Click project → view details page
✓ Create project → see it in list
✓ Handle slow API gracefully (should still show loading)
```

#### Reference Example

Use [src/features/tasks/**tests**/TaskBoard.test.tsx](src/features/tasks/__tests__/TaskBoard.test.tsx) as a pattern reference—similar list view with modal interaction.

#### Common Pitfalls

❌ **Don't test**: "Loading spinner exists" (test that data eventually loads)  
❌ **Don't pair**: Don't test create + list separately—test them together  
✅ **Do test**: Full user flow (load → view → interact)

---

### 2.3 Tasks (`src/features/tasks/`)

#### What to Test

- ✅ **Task board display**: Tasks grouped by status, drag-and-drop
- ✅ **Create task**: Form submission → task added to board
- ✅ **Update task**: Edit task → changes persist
- ✅ **Delete task**: Remove task → board updates
- ✅ **Task filtering**: Filter by assignee, priority, status
- ✅ **Task search**: Search by title or description
- ✅ **Sorting**: Sort by date, priority, or custom order
- ✅ **Error handling**: Network failures, validation errors

#### How to Spot What Needs Tests

| Observable Behavior | Test Type | Example |
|-------------------|-----------|---------|
| Tasks render grouped by status column | Integration | TaskBoard loads, verify 3 columns exist |
| Clicking task opens detail modal | Integration | Click task row, modal appears |
| Task can be edited and saved | Integration | Open modal, change fields, save, verify update |
| Deleted task disappears from board | Integration | Delete, waitFor removal, verify count |
| Filter by assignee narrows list | Integration | Change filter dropdown, verify filtered tasks |
| Search filters tasks by title | Integration | Enter search text, debounce, verify matches |
| Error on task create shows toast | Integration | MSW error response, verify error message |
| Sorting tasks works correctly | Unit + Integration | Unit: test sortTasks() function; Integration: verify UI |

#### Where to Write Tests

```
src/features/tasks/
├── __tests__/
│   ├── TaskBoard.test.tsx         ← Integration test template
│   ├── TaskModal.test.tsx         ← Integration test template
│   ├── TaskFilters.test.tsx       ← Integration: filter behavior
│   ├── taskUtils.test.ts          ← Unit test template
│   └── useTasks.test.ts           ← Custom hook tests
├── TaskBoard.tsx
├── TaskCard.tsx
├── TaskModal.tsx
├── TaskFilters.tsx
├── tasksApi.ts
├── taskUtils.ts
└── useTasks.ts
```

#### Testing Layers Breakdown

**Unit Tests** (`taskUtils.test.ts`)

```
✓ sortTasks(tasks, 'priority') returns sorted array
✓ filterTasks(tasks, criteria) returns matching tasks
✓ groupTasksByStatus(tasks) returns { todo: [], in_progress: [], ... }
✓ calculateTaskProgress(tasks) returns % complete
```

**Integration Tests** (`TaskBoard.test.tsx`, `TaskModal.test.tsx`)

```
✓ Board loads and displays all tasks
✓ Tasks grouped into status columns
✓ Clicking task opens modal with details
✓ Editing task form validates input
✓ Saving task calls API and refreshes board
✓ Deleting task removes it from board
✓ Filter dropdown changes visible tasks
✓ Search field finds matching tasks
```

**E2E Tests** (`e2e/task-flow.spec.ts`)

```
✓ Complete flow: login → view board → create task → see on board
✓ Edit task → changes visible after reload
✓ Delete task → confirmed removal
✓ Filter + search combo work together
```

#### Reference Examples

- [src/features/tasks/**tests**/TaskBoard.test.tsx](src/features/tasks/__tests__/TaskBoard.test.tsx) — Integration test template
- [src/features/tasks/**tests**/TaskModal.test.tsx](src/features/tasks/__tests__/TaskModal.test.tsx) — Modal interaction patterns
- [src/features/tasks/**tests**/taskUtils.test.ts](src/features/tasks/__tests__/taskUtils.test.ts) — Unit test template

#### Common Pitfalls

❌ **Don't mock React Query refresh** — test actual behavior through UI  
❌ **Don't over-test drag-and-drop** — focus on status change outcome, not gesture  
❌ **Don't test sorting logic in TaskBoard** — move logic to taskUtils.ts and test there  
✅ **Do test**: Full user flows (create → filter → edit → delete)

---

## 3. Testing by Layer

### 3.1 Unit Tests (Vitest)

**Purpose**: Test isolated logic in pure functions and utilities.

**When to use**: Functions with clear inputs → outputs, no side effects.

#### Setup

```typescript
// src/features/[feature]/__tests__/functionName.test.ts
import { describe, it, expect } from 'vitest'
import { myFunction } from '../myFile'

describe('myFunction', () => {
  it('should return expected output for given input', () => {
    const result = myFunction(input)
    expect(result).toBe(expected)
  })
})
```

No special setup needed—Vitest found unit tests by the glob pattern **`src/**/*.test.ts`**.

#### Checklist: What to Unit Test in Your App

- ✓ `authUtils.ts` — email/password validators, error parsing
- ✓ `taskUtils.ts` — sorting, filtering, grouping functions
- ✓ `lib/utils.ts` — any formatting, calculation, transformation helpers
- ✓ `projectsApi.ts` — URL builders, request/response transformers
- ✗ React components (integration tests are better)
- ✗ API calls directly (mock in integration tests)
- ✗ Hooks with side effects (integration tests with components)

#### Testing Pattern

```typescript
describe('passwordValidator', () => {
  it('should accept passwords >= 8 characters', () => {
    expect(passwordValidator('password123')).toBe(true)
  })
  
  it('should reject passwords < 8 characters', () => {
    expect(passwordValidator('short')).toBe(false)
  })
  
  it('should reject empty string', () => {
    expect(passwordValidator('')).toBe(false)
  })
})
```

**Key principle**: Test behavior, not implementation. Test the edges and error cases.

#### Run Unit Tests

```bash
npm test                    # Run all tests
npm run test:ui            # Interactive UI (easier to debug)
npm run test:coverage      # Coverage report
```

### 3.2 Integration Tests (Vitest + React Testing Library)

**Purpose**: Test components and features with realistic conditions (mocked APIs, real routing).

**When to use**: Multiple components interact, async rendering, user interactions, API integration.

#### Setup

All integration tests use custom render function from [src/test/test-utils.tsx](src/test/test-utils.tsx):

```typescript
// src/features/[feature]/__tests__/ComponentName.test.tsx
import { render, screen, waitFor } from '@/test/test-utils'
import { userEvent } from '@testing-library/user-event'
import { server } from '@/mocks/server'
import { http, HttpResponse } from 'msw'
import MyComponent from '../MyComponent'

describe('MyComponent', () => {
  it('should render and handle user interaction', async () => {
    render(<MyComponent />)
    
    // Interact
    const button = screen.getByRole('button', { name: /submit/i })
    await userEvent.click(button)
    
    // Assert
    expect(screen.getByText(/success/i)).toBeInTheDocument()
  })
})
```

#### What test-utils Provides

Your `render()` function automatically wraps tests with:

1. **React Query (`QueryClientProvider`)** — No retries, isolated from real API
2. **React Router (`MemoryRouter`)** — Allows `initialEntries` for route testing
3. **Auth Context (`AuthProvider`)** — Default authenticated user (optional override)

This means:

- ✅ Forms work
- ✅ Navigation works
- ✅ Hooks work
- ✅ APIs are mocked (MSW)

#### MSW: Mocking APIs in Tests

MSW (Mock Service Worker) intercepts API calls. All configured in [src/mocks/handlers.ts](src/mocks/handlers.ts).

**In your tests:**

```typescript
import { server } from '@/mocks/server'
import { http, HttpResponse } from 'msw'

describe('LoginPage', () => {
  // Override MSW handler for this test only
  it('should show error on invalid credentials', async () => {
    server.use(
      http.post('/api/auth/login', () => {
        return HttpResponse.json(
          { error: 'Invalid credentials' },
          { status: 401 }
        )
      })
    )
    
    render(<LoginPage />)
    await userEvent.fill(screen.getByLabelText(/email/i), 'wrong@email.com')
    await userEvent.fill(screen.getByLabelText(/password/i), 'wrong')
    await userEvent.click(screen.getByRole('button', { name: /login/i }))
    
    expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
  })
})
```

**Key MSW concepts:**

- Default handlers in [src/mocks/handlers.ts](src/mocks/handlers.ts) return success responses
- Override with `server.use()` to test error cases in specific tests
- All requests include 100ms realistic delay

#### Integration Test Pattern

```
1. RENDER the component
2. INTERACT (click, type, submit)
3. WAIT for async operations (if needed)
4. ASSERT observable outcomes
```

```typescript
it('should create task and update board', async () => {
  // 1. RENDER
  render(<TaskBoard />)
  
  // Wait for initial load
  await waitFor(() => {
    expect(screen.getByText('My Task')).toBeInTheDocument()
  })
  
  // 2. INTERACT
  const createBtn = screen.getByRole('button', { name: /create/i })
  await userEvent.click(createBtn)
  
  const input = screen.getByPlaceholderText(/task name/i)
  await userEvent.type(input, 'New Task')
  
  const submitBtn = screen.getByRole('button', { name: /add/i })
  await userEvent.click(submitBtn)
  
  // 3. WAIT
  await waitFor(() => {
    expect(screen.getByText('New Task')).toBeInTheDocument()
  })
  
  // 4. ASSERT
  const tasks = screen.getAllByRole('listitem')
  expect(tasks).toHaveLength(2)
})
```

#### Checklist: Integration Tests in Your App

- ✓ Component renders with default props
- ✓ Component renders with different props (authenticated vs. not)
- ✓ User interactions trigger state changes
- ✓ Loading states appear and resolve
- ✓ Error states appear on API failures
- ✓ Forms validate input
- ✓ Navigation happens after actions (click signup link → /signup page)
- ✓ API called with correct payload
- ✓ Empty states appear when appropriate
- ✗ Animation timing (testing delays)
- ✗ Component internals (useState, useEffect existence)
- ✗ Third-party library internals

#### Run Integration Tests

```bash
npm test                    # Run with Vitest
npm run test:ui            # Debug in browser UI (recommended)
```

### 3.3 E2E Tests (Playwright)

**Purpose**: Test user journeys in a real browser against real dev server.

**When to use**: Multi-step flows, cross-feature interactions, critical user paths.

#### Setup

All E2E tests configured in [playwright.config.ts](playwright.config.ts):

- Base URL: `http://localhost:5173`
- Auto-starts dev server
- Chromium browser
- HTML reporter

```typescript
// e2e/myFeature.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Feature flow', () => {
  test('should complete user journey', async ({ page }) => {
    // Navigate
    await page.goto('/login')
    
    // Interact
    await page.fill('input[type="email"]', 'john@example.com')
    await page.fill('input[type="password"]', 'password123')
    await page.click('button:has-text("Login")')
    
    // Assert
    await expect(page).toHaveURL('/dashboard')
    await expect(page.locator('text=Welcome')).toBeVisible()
  })
})
```

#### Preferred Selectors (in order)

1. **`getByRole()`** — Most accessible (screen readers work)

   ```typescript
   page.click('button:has-text("Submit")')
   page.fill('input[aria-label="Email"]', 'test@email.com')
   ```

2. **`getByLabel()`** — Form fields with labels

   ```typescript
   page.fill('input[aria-label="Email Address"]', 'test@email.com')
   ```

3. **`getByPlaceholder()`** — Fallback for inputs

   ```typescript
   page.fill('input[placeholder="Enter email"]', 'test@email.com')
   ```

4. **`data-testid`** — Only as last resort

   ```typescript
   page.click('[data-testid="submit-button"]')
   ```

❌ Avoid generic selectors like CSS classes or element IDs.

#### Checklist: E2E Tests for Your App

- ✓ **Auth flow**: Visit /login → enter creds → redirected to /dashboard
- ✓ **Signup flow**: Visit /signup → create account → auto-logged in
- ✓ **Protected route**: Visit /dashboard without login → redirected to /login
- ✓ **Task creation**: Login → navigate to board → create task → see on board
- ✓ **Task editing**: Create task → click to edit → save → changes visible
- ✓ **Task deletion**: Create task → delete → confirm gone
- ✓ **Cross-feature**: Login → view projects → click project → see tasks
- ✗ Pixel-perfect visual tests (use visual regression tools separately)
- ✗ Animations or transitions
- ✗ Keyboard accessibility testing (better tested at unit/integration level)

#### E2E Test Pattern

```typescript
test('should complete full task creation flow', async ({ page }) => {
  // 1. SETUP: Navigate to app, login
  await page.goto('/login')
  await page.fill('input[aria-label="Email"]', 'john@example.com')
  await page.fill('input[aria-label="Password"]', 'password123')
  await page.click('button:has-text("Login")')
  await page.waitForURL('/dashboard')
  
  // 2. INTERACTION: Navigate to tasks, create
  await page.click('a:has-text("Tasks")')
  await page.click('button:has-text("Create Task")')
  await page.fill('input[placeholder="Task name"]', 'My New Task')
  await page.click('button:has-text("Add Task")')
  
  // 3. ASSERTION: Verify result
  await expect(page.locator('text=My New Task')).toBeVisible()
})
```

#### Run E2E Tests

```bash
npm run test:e2e            # Run all E2E tests (headless)
npm run test:e2e:ui        # Open Playwright Inspector (can watch execution)
npx playwright show-report # View HTML report after run
```

#### Debugging E2E Tests

```typescript
// Pause test execution for debugging
await page.pause()

// Inspect page state
console.log(await page.content())  // HTML
await page.screenshot({ path: 'screenshot.png' })
```

---

## 4. How It Works: Technical Essentials

### 4.1 Test File Structure

```
src/features/[feature]/
├── __tests__/
│   ├── [Feature].test.tsx         ← Integration tests for component
│   ├── [helper].test.ts           ← Unit tests for utilities
│   └── [hook].test.ts             ← Tests for custom hooks
├── [Feature].tsx                  ← Component
├── [helper].ts                    ← Utilities/helpers
├── [hook].ts                      ← Custom hooks
└── api.ts                         ← API calls
```

**Naming conventions:**

- `*.test.ts` — Unit test file
- `*.test.tsx` — Integration (React component) test file
- `*.spec.ts` / `*.spec.tsx` — Alternative naming (works too)

### 4.2 Custom Render Function (`test-utils.tsx`)

All integration tests must use `render()` from [src/test/test-utils.tsx](src/test/test-utils.tsx):

```typescript
// ❌ Wrong
import { render } from '@testing-library/react'

// ✅ Correct
import { render, screen } from '@/test/test-utils'
```

This ensures components get:

- QueryClient (React Query)
- MemoryRouter (React Router)
- AuthProvider (Authentication context)

**Optional: Override auth for specific tests**

```typescript
it('should show login page for unauthenticated user', () => {
  // Test utils provides unauthenticated version
  render(<ProtectedComponent />, { route: '/protected' })
  expect(screen.getByText(/login required/i)).toBeInTheDocument()
})
```

### 4.3 MSW (Mock Service Worker)

Located in [src/mocks/](src/mocks/):

**Files:**

- `handlers.ts` — All API route definitions
- `server.ts` — Vitest setup (used automatically)
- `browser.ts` — E2E setup (used in Playwright)
- `data.ts` — Mock database and data generators

**How MSW works in tests:**

1. **Default behavior**: Returns success responses for all configured routes
2. **Override for specific test**: Use `server.use()` to mock errors
3. **Reset after test**: Automatic cleanup (configured in [src/test/setup.ts](src/test/setup.ts))

**Example: Mock an API error**

```typescript
import { server } from '@/mocks/server'
import { http, HttpResponse } from 'msw'

it('should handle API error', async () => {
  // Override just this endpoint for this test
  server.use(
    http.post('/api/tasks', () => {
      return HttpResponse.json(
        { error: 'Server error' },
        { status: 500 }
      )
    })
  )
  
  render(<TaskForm />)
  await userEvent.click(screen.getByRole('button', { name: /submit/i }))
  
  expect(screen.getByText(/server error/i)).toBeInTheDocument()
})
```

### 4.4 Coverage Goals

**Don't obsess over coverage numbers.** Instead, ask:

- ✓ Does this test verify real user behavior?
- ✓ Would this test break if the feature broke?
- ✓ Is this test maintainable (survives refactors)?
- ✓ Does it give me confidence in production?

Target coverage by layer:

- **Unit tests**: 70-80% (focus on logic)
- **Integration tests**: 60-70% (focus on features)
- **E2E tests**: Critical paths only (not 100%)

```bash
npm run test:coverage      # See current coverage
```

---

## 5. Spotting What Needs Tests: Decision Heuristics

Use these questions to decide *what* to test and *where*.

### 5.1 "Should I Test This?"

| Scenario | Answer | Why |
|----------|--------|-----|
| Pure utility function (no side effects) | ✅ Unit test | Fast, valuable, low fragility |
| Component + API call + user interaction | ✅ Integration test | Most valuable for frontend |
| Third-party library behavior | ❌ Skip | Trust their tests |
| JSX structure (divs, classes) | ❌ Skip | Implementation detail |
| CSS styling | ❌ Skip | Use visual regression tools |
| Animation timing | ⚠️ Skip | Brittle, slow, low value |
| Critical user journey | ✅ E2E test | Highest confidence |
| Error state the app shows users | ✅ Integration test | Verify error handling |
| Conditional rendering based on props | ✅ Integration test | Test behavior, not implementation |
| Accessibility attributes | ⚠️ Skip (mostly) | Use E2E with accessible selectors |

### 5.2 "Which Layer?"

```
"Is this logic isolated?"
→ YES → UNIT test
→ NO ↓

"Do components interact?"
→ YES → INTEGRATION test
→ NO ↓

"Is this a critical user journey?"
→ YES → E2E test
→ NO → Consider skipping
```

### 5.3 "What Test Will Break on Refactor?"

Red flag: Test depends on implementation details.

```typescript
// ❌ BAD: Depends on component internals
expect(component.setState({ isLoading: false })).toBe(true)

// ❌ BAD: Depends on HTML structure
expect(screen.getByTestId('submit-btn-spinner')).toBeInTheDocument()

// ✅ GOOD: Tests observable behavior
expect(screen.getByRole('button', { name: /submit/i })).toBeDisabled()

// ✅ GOOD: Tests user outcome
expect(screen.getByText(/success/i)).toBeInTheDocument()
```

### 5.4 Feature Priority Matrix

**High-value tests to write first:**

| Feature | Layer | Value | Ease |
|---------|-------|-------|------|
| Login form | Integration | 🔴 Critical | 🟢 Easy |
| Protected routes | E2E | 🔴 Critical | 🟢 Easy |
| Create task | Integration | 🔴 Critical | 🟢 Easy |
| Task filtering | Integration + Unit | 🟡 High | 🟡 Medium |
| Project listing | Integration | 🟡 High | 🟢 Easy |
| Error handling | Integration | 🟡 High | 🟡 Medium |
| Search tasks | Unit + Integration | 🟡 High | 🟡 Medium |
| Drag-and-drop | E2E | 🟢 Low | 🔴 Hard |

---

## 6. Workflow & Best Practices

### 6.1 Test-First Mindset

**Step 1: Define the behavior** (before writing code)

```
What does the user see?
What action triggers change?
What's the expected outcome?
```

**Step 2: Write the test** (skeleton, will fail)

```typescript
it('should create a task and add it to the board', () => {
  render(<TaskBoard />)
  // TODO
})
```

**Step 3: Implement the feature** (make test pass)

**Step 4: Refactor** (keep test passing)

This approach forces you to think about behavior first, not implementation.

### 6.2 Common Testing Patterns

#### Pattern 1: Form Submission

```typescript
it('should submit form and show success', async () => {
  render(<LoginForm />)
  
  await userEvent.type(screen.getByLabelText(/email/i), 'test@email.com')
  await userEvent.type(screen.getByLabelText(/password/i), 'password123')
  
  const submitBtn = screen.getByRole('button', { name: /login/i })
  await userEvent.click(submitBtn)
  
  // Wait for async operation
  await waitFor(() => {
    expect(screen.getByText(/welcome/i)).toBeInTheDocument()
  })
})
```

#### Pattern 2: Loading States

```typescript
it('should show loading spinner while data loads', async () => {
  render(<ProjectList />)
  
  // Verify spinner appears
  expect(screen.getByRole('progressbar')).toBeInTheDocument()
  
  // Wait for data to load
  await waitFor(() => {
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })
  
  // Verify data appears
  expect(screen.getByText('Project Name')).toBeInTheDocument()
})
```

#### Pattern 3: Error Handling

```typescript
it('should show error message on API failure', async () => {
  // Override MSW to return error
  server.use(
    http.get('/api/projects', () => {
      return HttpResponse.json(
        { error: 'Server error' },
        { status: 500 }
      )
    })
  )
  
  render(<ProjectList />)
  
  await waitFor(() => {
    expect(screen.getByText(/server error/i)).toBeInTheDocument()
  })
})
```

#### Pattern 4: List Item Interaction

```typescript
it('should edit item and update list', async () => {
  render(<TaskList />)
  
  // Find item
  const taskItem = screen.getByText('Original Title')
  
  // Edit action
  const editBtn = within(taskItem).getByRole('button', { name: /edit/i })
  await userEvent.click(editBtn)
  
  // Update
  const input = screen.getByDisplayValue('Original Title')
  await userEvent.clear(input)
  await userEvent.type(input, 'Updated Title')
  
  const saveBtn = screen.getByRole('button', { name: /save/i })
  await userEvent.click(saveBtn)
  
  // Verify
  await waitFor(() => {
    expect(screen.getByText('Updated Title')).toBeInTheDocument()
  })
})
```

### 6.3 Writing Tests for Refactoring

**Good tests enable confident refactoring.**

When refactoring, tests should:

- ✅ Still pass with internal changes
- ✅ Still pass with different selectors
- ✅ Still pass with different component structure
- ❌ Break only if actual behavior changed

```typescript
// ❌ BAD: Will break on internal refactor
const { dataAttribute } = render(<Component />)
expect(dataAttribute).toBe('value')

// ✅ GOOD: Will only break on real changes
expect(screen.getByText('Expected User Outcome')).toBeInTheDocument()
```

### 6.4 Maintaining Test Quality

**Review checklist for each test:**

- [ ] Does it test observable behavior (not implementation)?
- [ ] Would this test catch a real bug?
- [ ] Would this test survive an internal refactor?
- [ ] Is it readable and clear what it's testing?
- [ ] Does it use semantic queries (getByRole, getByLabel)?
- [ ] Does it wait for async correctly (waitFor, not hardcoded delays)?
- [ ] Does it clean up properly (automatic with test-utils)?

### 6.5 When NOT to Add a Test

❌ **Skip testing if:**

- It's a third-party library (trust their tests)
- It's pure presentation (JSX structure only)
- It's an animation or visual effect
- The cost of maintaining the test > value it provides
- You'd need extensive mocking to make it work

**Example:**

```typescript
// ❌ Not worth testing
<div className={isActive ? 'active' : ''}></div>

// ✅ Worth testing
<button disabled={isDisabled} onClick={handleClick}>
  {isLoading ? 'Loading...' : 'Submit'}
</button>
```

---

## 7. Quick Reference: Commands

```bash
# Run all tests (watch mode)
npm test

# Run with interactive UI (recommended for development)
npm run test:ui

# Run E2E tests
npm run test:e2e

# Run E2E with Playwright UI (can watch execution)
npm run test:e2e:ui

# View coverage report
npm run test:coverage

# Run single test file
npm test -- src/features/auth/__tests__/LoginPage.test.tsx

# Run tests matching a pattern
npm test -- --grep "should login"

# Debug: Pause test execution
test.only() at top of test file, then npm test
```

---

## 8. Resources & Philosophy

This guide complements [AGENTS.md](AGENTS.md), which covers testing philosophy and mentorship approach.

**Key principle from AGENTS.md to always remember:**

> "Test behaviors users depend on, not implementation details. If this component changes internally but the feature still works, the test should still pass."

**For deeper dives:**

- [Testing Library best practices](https://testing-library.com/docs/)
- [Playwright docs](https://playwright.dev/docs/intro)
- [Vitest configuration](https://vitest.dev/)
- [MSW documentation](https://mswjs.io/)

---

## 9. Example Test Implementations

See these files for complete, working examples:

**Unit Tests:**

- [src/features/auth/**tests**/authUtils.test.ts](src/features/auth/__tests__/authUtils.test.ts) — Template for utility functions

**Integration Tests:**

- [src/features/auth/**tests**/LoginPage.test.tsx](src/features/auth/__tests__/LoginPage.test.tsx) — Form submission pattern
- [src/features/tasks/**tests**/TaskBoard.test.tsx](src/features/tasks/__tests__/TaskBoard.test.tsx) — List + interaction pattern
- [src/features/tasks/**tests**/TaskModal.test.tsx](src/features/tasks/__tests__/TaskModal.test.tsx) — Modal pattern

**E2E Tests:**

- [e2e/auth.spec.ts](e2e/auth.spec.ts) — Multi-step user flow
- [e2e/task-flow.spec.ts](e2e/task-flow.spec.ts) — Cross-feature journey

---

**Happy testing! Use this guide whenever you're unsure about what to test or how to test it.**
