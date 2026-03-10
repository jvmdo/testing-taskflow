import { LoginCredentials, SignupCredentials } from '../../types'

const TOKEN_KEY = 'auth_token'

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function removeStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6
}

export function validateLoginForm(credentials: LoginCredentials): {
  isValid: boolean
  errors: { email?: string; password?: string }
} {
  const errors: { email?: string; password?: string } = {}

  if (!credentials.email) {
    errors.email = 'Email is required'
  } else if (!isValidEmail(credentials.email)) {
    errors.email = 'Invalid email format'
  }

  if (!credentials.password) {
    errors.password = 'Password is required'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateSignupForm(credentials: SignupCredentials): {
  isValid: boolean
  errors: { email?: string; password?: string; name?: string }
} {
  const errors: { email?: string; password?: string; name?: string } = {}

  if (!credentials.name) {
    errors.name = 'Name is required'
  } else if (credentials.name.length < 2) {
    errors.name = 'Name must be at least 2 characters'
  }

  if (!credentials.email) {
    errors.email = 'Email is required'
  } else if (!isValidEmail(credentials.email)) {
    errors.email = 'Invalid email format'
  }

  if (!credentials.password) {
    errors.password = 'Password is required'
  } else if (!isValidPassword(credentials.password)) {
    errors.password = 'Password must be at least 6 characters'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
