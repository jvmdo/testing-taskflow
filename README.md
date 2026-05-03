# TaskFlow - A testing exercise

TaskFlow is a simplified project management web tool. I vibe coded it. My purpose is to learn and practice writing tests for React applications using Vitest, react-testing-library, MSW and Playwright.

The [GUIDE](/GUIDE.md) file contains instructions for me.

The [AGENTS](/AGENTS.md) file contains instructions for my AI pair programmer. I'll use it as a senior who can help, but won't code anything.

## Stack

- Vite
- React
- TailwindCSS
- Tanstack Query
- Vitest
- Testing Library
- Mock Service Worker
- Playwright

## My process

I started writing integration because of "Write tests. Not too many. Mostly integration". Then I found myself asking whether a test is unit or integration.

E2E tests aren't for real since there is no backend.

## What I Learned

- Getting familiarized with Testing Library and Jest DOM APIs.

- How to render components, query DOM elements, interact with elements and assert based on conditions.

- Use `await findBy*` to wait for elements to be present in DOM.
  - If you intention is to wait only, there is no need for `expect` its result, since it'll throw if not found.

- Use `await waitFor(() => {})` to assert that a function was called.

- For hoisted mocks (created with `vi.hoisted()`), you must call `.mockClear()` in `beforeEach` to _reset the call count_. `vi.clearAllMocks()` alone _isn't sufficient_ for hoisted mocks.

- **DON'T** Check if `useNavigate` was called for **integration tests**, it's a implementation detail.
  - Render routes for involved components or entire app, perform the actual navigation then check the destination page content

    ```tsx
    <Routes>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/project/:id" element={<ProjectPage />} />
    </Routes>
    ```

  - It's ok to mock `useNavigate` for unit tests though

- Proper way to test for invalid fields in forms depends on good a11y. Fields should include _visible error message_ + `aria-invalid` + `aria-describedby`. You'll have 3 different ways to assert, ranked:
  1. Get the input by role and name (label) then assert to be invalid; then assert again to have accessible description;
  2. Get the input by role, name and description then assert to be invalid
  3. Get the input by label then assert to be invalid; get the error message by text then assert to be in document;
  - `getByRole()` is preferable over `getByLabelText()`. The former enforces better a11y.
  - There is also `toHaveAccessibleErrorMessage()` but it depends on `aria-errormessage` which is not commonly used.

- MSW for _mocking backend responses_ is the correct pattern for frontend _integration tests_ because the goal is to _verify how the UI behaves_ given specific API responses, **not to reproduce backend state or logic**. By controlling the server response, tests remain deterministic, fast, and focused on the frontend contract with the API.

- A component that uses context should be `render`ed within its `Context.Provider` with a mocked context `value`. Mock the value not the hook!

- Loading spinners should have `role="status"` and either `aria-label` or `sr-only content`.

- Getting familiarized with Playwright APIs.

- Each Playwright test runs in an fresh new isolated context. No need to do cleanups like `localStorage.clear()`.

- E2E tests should stay minimal and critical-path focused. Use integrations to test for edge cases.

- Playwright prevents UI race conditions, not application-state race conditions
  - That's why I had problems with `page.reload()`
  - After clicking the sign-in button, the application still needs time to finish the authentication request, persist the session, and redirect to `/dashboard`. If `page.reload()` happens _before this process finishes_, **the app reloads without a valid session** and redirects back to `/login`
  - To prevent this race condition, the test should **wait for a reliable, user-visible signal** that the login flow finished.

- Remember to use Vitest's `expect.stringMatching()` when asserting in deep objects

- Remember that

  ```ts
  console.log(localStorage.hasOwnProperty("setItem")); // false
  console.log(Storage.prototype.hasOwnProperty("setItem")); // true
  ```

- To ensure RTL auto-cleanup works in Vitest, you must make sure to enable `globals` in `vite.config.ts` (`{test: { globals }}`).

- Reference a setup file in `vite.config.ts` to run for every RTL test.

- MSW performs path matching, not substring matching. It means that you should **provide full path of resource**. You could also provide a regex but it's not recommended.

- There's no need to include ARIA attributes for `dt` and `dd` elements. The implicit relationship created by correct HTML structure is sufficient. HOWEVER, RTL won't be able to `getByRole("term", {name})` unless you explicit link (`id` + `aria-labelledby`) `dt` and `dd`. Explicit labeling is recommended only if the markup cannot follow the correct structure (dl > dt + dd) because of layout
  - You want to query `dd` (definition) by its `dt` (name) anyway: label then `getByRole("definition", {name: dt text})`
  - Keep in mind that the order matters here: `dd` should IMMEDIATELY FOLLOW `dt`.

- RTL `closest` and `within` for scoped queries.

- The `name` in `screen.getByRole("", {name: ""})` isn't necessarily the elements's _text content_. The **accessible name is calculated** by browsers and can come from several sources, depending on the element's role.
  - Keep in mind that not all _text content_ is an accessible name. For instance, a `<p>` can contain text but it's `name` will be empty.

- Route definition is **mandatory** if the component under testing uses RR7 APIs, like `useParams()`. Pass `Routes` and `Route` to the custom `render` function.

- `role="alert"` is intended for _dynamic updates_ inside an already rendered page. If the entire page content becomes the error UI, there's no need for such an ARIA attribute
  - For example, a form error message is injected dynamically. For testing, you should `expect(input).toHaveAccessibleDescription(/message/);`. No need for checking the message element itself since the previous assertion guarantees it's in DOM.

- Be careful when querying with `name` vs `toHaveTextContent`. The former will be used to filter out elements while the latter will return the first match.

- How to interact with `select` inputs in RTL:

  ```tsx
  await userEvent.selectOption(screen.getByRole("combobox", { name: <label-name> }, <value>))
  ```

- `section` without name is treated as generic by assistive technologies. In order to give `section` a name, you should explicit `label`, `labelledBy` or `title` it. `h1-6` alone are not sufficient.
  - A named `section` is treated as a _landmark region_. You should only name sections if it's significant enough to be a landmark otherwise the practice can clutter the navigation experience of a11y users
  - `getByRole('region', {name: ""})` only works for `h1` and `h2` if `section` hasn't an explicit name.

- Be aware of in **memory mutation** carried by MSW. Make sure to `resetMockData()` after each test otherwise tests will conflict!

- Inputs must have a persistent accessible name. Either `<label />` our `aria-label`. `placeholder` alone is not sufficient.

- Modals built with `div` should have `role=dialog` and `aria-modal='true'`.

- Get a nested element then clicked it. The event propagates to its parent. You don't need to `closest` to the parent.

- `userEvent.type()` **appends** text. If you want to replace, `userEvent.clear(element)` before typing.

- You should ideally assert one behavior per test. For example, write a separate test for each validation for every field in a form. Wrap them in a dedicated block and reuse repeated setup.

  ```ts
  describe("Create task form validation", () => {
    beforeEach(() => {})

    it("should require title", ...)

    it("should enforce minimum title length", ...)

    it("should require description", ...)

    it("should validate priority selection", ...)
  })
  ```

- When a component under test shows no UI feedback (no DOM changes), you must **assert on side effects**, such as function calls, API mocks, or internal state changes
  - If the component’s explicit job is to call a create/update/delete function with specific payload, then asserting the call is valuable
  - If the component’s job is to produce a user-visible outcome, then you should assert changes in the UI.

- New 19.2's `React.SubmitEvent<HTMLFormElement>`.

- `form` won't be a "landmark" for a11y unless it has an `aria-label` set. In other words, you write the label otherwise `getByRole` won't find the form by role
  - It could be also a `aria-labelledby` if the form name is a heading or something else.

- Use `toHaveFormValues` to test an entire form at once by passing an object of expected name-value pairs, which is efficient for verifying multiple inputs, checkboxes, and selects. Conversely, `toHaveValue` is best for asserting the value of a single specific input field
  - **CAVEAT WARNING**: `toHaveFormValues` required `name` to be defined in every field.

- `userEvent.setup()` is recommended on RTL version 14 although direct call is still supported.

- DON'T try to write an empty string in a field. It won't work. Use `userEvent.clear(field)` instead.

- a11y agents WON'T read both `aria-label` and text content. The accessible name becomes what's defined in label.

- Element's `id` must be globally unique! Pass a simple string then see yourself loosing your mind because of JSDOM accusing multiple elements were found.

- `article`, as for `section` and `form`, won't be a landmark unless an accessible name is given to it.

- API mock rule for unit test: mock at the network boundary (API functions, fetch), not at the hook level, unless you specifically want to test hook behavior in isolation
  - Make sure to mock individually per test:
    - Loading: `vi.spyOn(., ..).mockReturnValue(new Promise(() => {}));`
    - Error: `vi.spyOn(., ..).mockRejectedValue({message: "Error"})`
    - Success: `vi.spyOn(., ..).mockResolvedValue({value: Value})`

- There is no practical differences between `import * as example from './example' => vi.mock('./example')`  and `vi.mock('./example')` directly. The import is useful when you want to spy on individual exports without mocking the entire module
  - Individual: `vi.spyOn(example, "some-export").mockX()`, `expect(example.someExport)`
  - Entire: `vi.mock('./example')`, `vi.mocked(someExport)`, `expect(someExport)`
    - If you mock the entire module, you can use the actual exports from that module. The module is mocked, so its exports are, but you'll need to wrap each import in `vi.mocked()` to get TS features.

- MSW's `server.use()` override is an... override. **It replaces the entire handler implementation**. So, if the handler has a delay, it'll be erased. You should explicit delay in the override otherwise async asserts won't work.

- A test that asserts an optimistic update and exits immediately leaves the real async mutation still in-flight. **Subsequent tests inherit its side effects**. Always wait for the full mutation lifecycle to complete before letting the test exit.

## Remaining questions

### Is it unit or integration?

Think about **scope and responsibility**, not whether a component has side-effects or contains children.

A `TaskModal` is small, one-responsibility, and therefore usually tested **as a unit** (render it in isolation and assert it calls the API / validates). `ProjectPage` is a coordinator of many pieces (hooks, filters, TaskBoard, modals, routing) so it’s tested **as an integration** (render the real children, wire up providers/routes, and assert how pieces interact).

#### What you’re trying to verify

- Unit: “Does this component implement its own responsibility correctly?”
  - Validation, form submission, calling the mutation API with correct args, local UI states
  - Mock external systems and children that are irrelevant to that responsibility
- Integration: “Do components work together and produce the expected user outcome?”
  - Open modal → create task → board shows the task, filters apply, routing works
  - Depends on children logic and realistic API responses (MSW)

#### How many collaborators before it stops being a unit

- Unit = One component + trivial children or presentational children
- Integration = Multiple interactive components coordinating state/side effects

#### API calls: not the deciding factor

- Both unit and integration tests will involve API calls. The difference is whether those calls are **mocked at the boundary** (unit) or **mocked to behave like the real backend for the whole flow** (integration)
- Asserting that a modal called the create mutation is a valid **unit-level boundary check**
- Asserting that the new task appears on the board after the modal is submitted is an **integration-level outcome**

#### Quick decision checklist (apply to each component)

- Does the behavior you want to assert involve only this component’s local responsibility? → unit.
- Does it require the actual behavior of children, routing, global providers, or state sharing? → integration.

#### Concrete examples

- **TaskModal (unit)**

  - Render `<TaskModal ... />` with fake props.
  - Spy or mock the API utility function; assert `mutate` called with correct payload.
  - Assert validation messages, dialog open/close behavior, accessible labels.
  - Do **not** assert that TaskBoard updated.

- **ProjectPage (integration)**

  - Render `<ProjectPage />` (or `<Routes>` with `/project/:id`) with providers (QueryClient, Router, Auth).
  - Use MSW to return realistic tasks/projects.
  - Simulate opening the create modal, fill + submit, then assert the task appears in backlog column — this verifies wiring between modal → page state → TaskBoard.
  - Also test filters, loading and error states, and interactions between components.

### Should I duplicate unit tests in integration ones?

“Happy path at higher level, edge cases at lower level” rule also apply between integration and unit tests. But the real deciding factor is whether the SUT outcome cross component boundaries.

In this app, since only successful creation of tasks affects the page (board), while validation/errors stay inside the modal (SUT), only the success should case be tested at integration. If failures produce page-level effects (e.g., toast), those also should be tested at integration, which is not the case.

Validation errors shown, submit disabled, field-level messages these are UI owned by the create task modal and so their tests belongs to this unit only.

Lastly, there's no actual duplication. You are testing a different observable outcome (`expect(createTask).toHaveBeenCalled()` vs `expect(toast).toBeVisible()`). Write both:

- `it("calls createTask mutation with correct payload when form is valid", async () => { ... })`
- `it("creates a task and displays it in the backlog", async () => { ... })`

Rule: promote a test to integration only if the outcome is observable outside the component under test.
