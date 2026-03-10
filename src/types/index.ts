export type TaskStatus = 'backlog' | 'in-progress' | 'done'
export type UserRole = 'admin' | 'member' | 'viewer'

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: UserRole
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  assigneeId: string | null
  projectId: string
  createdAt: string
  updatedAt: string
  priority: 'low' | 'medium' | 'high'
}

export interface Project {
  id: string
  name: string
  description: string
  ownerId: string
  memberIds: string[]
  createdAt: string
  updatedAt: string
}

export interface AuthResponse {
  user: User
  token: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupCredentials {
  email: string
  password: string
  name: string
}

export interface CreateTaskInput {
  title: string
  description: string
  status: TaskStatus
  assigneeId: string | null
  projectId: string
  priority: 'low' | 'medium' | 'high'
}

export interface UpdateTaskInput {
  title?: string
  description?: string
  status?: TaskStatus
  assigneeId?: string | null
  priority?: 'low' | 'medium' | 'high'
}

export interface CreateProjectInput {
  name: string
  description: string
}

export interface ApiError {
  message: string
  code?: string
}
