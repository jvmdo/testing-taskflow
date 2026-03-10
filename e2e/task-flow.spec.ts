import { test, expect } from '@playwright/test'

test.describe('Task Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login')
    await page.getByLabel(/email/i).fill('john@example.com')
    await page.getByLabel(/password/i).fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page).toHaveURL('/dashboard')
  })

  test('should navigate to project and see task board', async ({ page }) => {
    // Click on first project
    await page.getByText('Website Redesign').click()
    
    await expect(page.getByRole('heading', { name: 'Website Redesign' })).toBeVisible()
    await expect(page.getByTestId('column-backlog')).toBeVisible()
    await expect(page.getByTestId('column-in-progress')).toBeVisible()
    await expect(page.getByTestId('column-done')).toBeVisible()
  })

  test('should create a new task', async ({ page }) => {
    await page.getByText('Website Redesign').click()
    
    // Click Add Task button
    await page.getByRole('button', { name: /add task/i }).click()
    
    // Fill in task details
    await expect(page.getByTestId('create-task-modal')).toBeVisible()
    await page.getByTestId('new-task-title-input').fill('New test task')
    await page.getByTestId('new-task-description-input').fill('This is a test task description')
    await page.getByTestId('new-task-priority-select').selectOption('high')
    
    // Submit
    await page.getByRole('button', { name: /create task/i }).click()
    
    // Verify task appears
    await expect(page.getByText('New test task')).toBeVisible()
  })

  test('should edit an existing task', async ({ page }) => {
    await page.getByText('Website Redesign').click()
    
    // Click on a task
    await page.getByTestId('task-card-task-2').click()
    
    // Edit the title
    await expect(page.getByTestId('task-modal')).toBeVisible()
    await page.getByTestId('task-title-input').fill('Updated task title')
    
    // Save
    await page.getByRole('button', { name: /save changes/i }).click()
    
    // Verify update
    await expect(page.getByText('Updated task title')).toBeVisible()
  })

  test('should filter tasks by search', async ({ page }) => {
    await page.getByText('Website Redesign').click()
    
    // Search for a task
    await page.getByTestId('task-search').fill('navigation')
    
    // Verify only matching tasks are shown
    await expect(page.getByText('Implement responsive navigation')).toBeVisible()
    await expect(page.getByText('Design homepage mockup')).not.toBeVisible()
  })

  test('should filter tasks by status', async ({ page }) => {
    await page.getByText('Website Redesign').click()
    
    // Filter by done status
    await page.getByTestId('status-filter').selectOption('done')
    
    // Verify only done tasks are shown
    await expect(page.getByText('Design homepage mockup')).toBeVisible()
  })

  test('should filter tasks by assignee', async ({ page }) => {
    await page.getByText('Website Redesign').click()
    
    // Filter by assignee
    await page.getByTestId('assignee-filter').selectOption('user-1')
    
    // Verify only tasks assigned to that user are shown
    await expect(page.getByText('Implement responsive navigation')).toBeVisible()
  })

  test('should clear all filters', async ({ page }) => {
    await page.getByText('Website Redesign').click()
    
    // Apply filters
    await page.getByTestId('task-search').fill('navigation')
    await page.getByTestId('status-filter').selectOption('in-progress')
    
    // Clear filters
    await page.getByRole('button', { name: /clear/i }).click()
    
    // Verify all tasks are shown again
    await expect(page.getByText('Design homepage mockup')).toBeVisible()
    await expect(page.getByText('Implement responsive navigation')).toBeVisible()
  })
})
