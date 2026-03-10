/**
 * Integration Tests for LoginPage Component
 * 
 * Students: Implement tests for the login form behavior.
 * These tests use MSW to mock API responses.
 * 
 * Key concepts:
 * - Testing form validation
 * - Testing async form submission
 * - Testing error handling
 * - Testing navigation/redirects
 * 
 * Run tests: npm test
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '../../../test/test-utils'
import userEvent from '@testing-library/user-event'
import { LoginPage } from '../LoginPage'
import { http, HttpResponse } from 'msw'
import { server } from '../../../mocks/server'

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should render login form', () => {
    // TODO: Implement this test
    // HINT: Check for email input, password input, and submit button
    expect(true).toBe(true)
  })

  it('should show validation errors for empty submission', async () => {
    // TODO: Implement this test
    // HINT: Click submit without filling form, check for error messages
    expect(true).toBe(true)
  })

  it('should show validation error for invalid email', async () => {
    // TODO: Implement this test
    expect(true).toBe(true)
  })

  it('should show API error for wrong credentials', async () => {
    // TODO: Implement this test
    // HINT: Submit form with wrong password and verify error message
    expect(true).toBe(true)
  })

  it('should redirect on successful login', async () => {
    // TODO: Implement this test
    // HINT: Submit with correct credentials and check navigate was called
    expect(true).toBe(true)
  })

  it('should disable submit button while submitting', async () => {
    // TODO: Implement this test
    expect(true).toBe(true)
  })

  it('should have link to signup page', () => {
    // TODO: Implement this test
    expect(true).toBe(true)
  })

  it('should show demo credentials hint', () => {
    // TODO: Implement this test
    expect(true).toBe(true)
  })
})

describe('LoginPage - Network Errors', () => {
  it('should handle network failure gracefully', async () => {
    // TODO: Implement this test
    // HINT: Use MSW to simulate network error
    // server.use(
    //   http.post('/api/auth/login', () => {
    //     return HttpResponse.error()
    //   })
    // )
    expect(true).toBe(true)
  })

  it('should handle server 500 error', async () => {
    // TODO: Implement this test
    expect(true).toBe(true)
  })
})
