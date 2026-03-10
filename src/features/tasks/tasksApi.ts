import { Task, CreateTaskInput, UpdateTaskInput, User } from '../../types'
import { getStoredToken } from '../auth/authUtils'

const API_BASE = '/api'

function getAuthHeaders() {
  const token = getStoredToken()
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'An error occurred' }))
    throw new Error(error.message || 'Request failed')
  }
  return response.json()
}

export async function fetchProjectTasks(projectId: string): Promise<{ tasks: Task[] }> {
  const response = await fetch(`${API_BASE}/projects/${projectId}/tasks`, {
    headers: getAuthHeaders(),
  })
  return handleResponse(response)
}

export async function createTask(input: CreateTaskInput): Promise<{ task: Task }> {
  const response = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(input),
  })
  return handleResponse(response)
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<{ task: Task }> {
  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(input),
  })
  return handleResponse(response)
}

export async function deleteTask(id: string): Promise<{ success: boolean }> {
  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  })
  return handleResponse(response)
}

export async function fetchUsers(): Promise<{ users: User[] }> {
  const response = await fetch(`${API_BASE}/users`, {
    headers: getAuthHeaders(),
  })
  return handleResponse(response)
}
