import { AuthResponse, LoginCredentials, SignupCredentials, User } from '../../types'
import { getStoredToken } from './authUtils'

const API_BASE = '/api'

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }))
    throw new Error(error.message || 'Request failed')
  }
  return response.json()
}

export async function loginApi(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
  return handleResponse<AuthResponse>(response)
}

export async function signupApi(credentials: SignupCredentials): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
  return handleResponse<AuthResponse>(response)
}

export async function getCurrentUser(): Promise<{ user: User }> {
  const token = getStoredToken()
  if (!token) {
    throw new Error('No token found')
  }

  const response = await fetch(`${API_BASE}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  return handleResponse<{ user: User }>(response)
}
