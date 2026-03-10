import { test, expect } from '@playwright/test'

test.describe('Project Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/login')
    await page.getByLabel(/email/i).fill('john@example.com')
    await page.getByLabel(/password/i).fill('password123')
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page).toHaveURL('/dashboard')
  })

  test('should display all projects on dashboard', async ({ page }) => {
    await expect(page.getByText('Website Redesign')).toBeVisible()
    await expect(page.getByText('Mobile App Development')).toBeVisible()
    await expect(page.getByText('API Integration')).toBeVisible()
  })

  test('should show project statistics', async ({ page }) => {
    // Check stats cards are visible
    await expect(page.getByText('Total Projects')).toBeVisible()
    await expect(page.getByText('In Progress')).toBeVisible()
    await expect(page.getByText('Completed')).toBeVisible()
    await expect(page.getByText('Backlog')).toBeVisible()
  })

  test('should create a new project', async ({ page }) => {
    // Click new project button
    await page.getByRole('button', { name: /new project/i }).click()
    
    // Fill in project details
    await page.getByLabel(/project name/i).fill('My New Project')
    await page.getByLabel(/description/i).fill('This is a test project')
    
    // Submit
    await page.getByRole('button', { name: /create project/i }).click()
    
    // Verify project appears
    await expect(page.getByText('My New Project')).toBeVisible()
  })

  test('should navigate to project page', async ({ page }) => {
    await page.getByText('Website Redesign').click()
    
    await expect(page).toHaveURL(/\/project\/project-1/)
    await expect(page.getByRole('heading', { name: 'Website Redesign' })).toBeVisible()
  })

  test('should navigate back to dashboard from project', async ({ page }) => {
    await page.getByText('Website Redesign').click()
    
    await page.getByText('Back to Dashboard').click()
    
    await expect(page).toHaveURL('/dashboard')
  })

  test('should show user recent tasks on dashboard', async ({ page }) => {
    // Check that recent tasks section exists
    await expect(page.getByText('Your Recent Tasks')).toBeVisible()
  })
})
