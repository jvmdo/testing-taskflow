import { http, HttpResponse, delay } from 'msw'
import { users, projects, tasks, addTask, updateTask, deleteTask, addProject } from './data'
import { LoginCredentials, SignupCredentials, CreateTaskInput, UpdateTaskInput, CreateProjectInput, Task, Project } from '../types'

const API_DELAY = 100

export const handlers = [
  // Auth handlers
  http.post('/api/auth/login', async ({ request }) => {
    await delay(API_DELAY)
    const { email, password } = await request.json() as LoginCredentials
    
    const user = users.find(u => u.email === email)
    
    if (!user || password !== 'password123') {
      return HttpResponse.json(
        { message: 'Invalid email or password' },
        { status: 401 }
      )
    }
    
    return HttpResponse.json({
      user,
      token: 'mock-jwt-token-' + user.id,
    })
  }),

  http.post('/api/auth/signup', async ({ request }) => {
    await delay(API_DELAY)
    const { email, password, name } = await request.json() as SignupCredentials
    
    if (users.some(u => u.email === email)) {
      return HttpResponse.json(
        { message: 'Email already exists' },
        { status: 400 }
      )
    }
    
    if (password.length < 6) {
      return HttpResponse.json(
        { message: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }
    
    const newUser = {
      id: `user-${Date.now()}`,
      email,
      name,
      role: 'member' as const,
    }
    
    users.push(newUser)
    
    return HttpResponse.json({
      user: newUser,
      token: 'mock-jwt-token-' + newUser.id,
    })
  }),

  http.get('/api/auth/me', async ({ request }) => {
    await delay(API_DELAY)
    const authHeader = request.headers.get('Authorization')
    
    if (!authHeader?.startsWith('Bearer ')) {
      return HttpResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const token = authHeader.replace('Bearer ', '')
    const userId = token.replace('mock-jwt-token-', '')
    const user = users.find(u => u.id === userId)
    
    if (!user) {
      return HttpResponse.json(
        { message: 'User not found' },
        { status: 404 }
      )
    }
    
    return HttpResponse.json({ user })
  }),

  // Project handlers
  http.get('/api/projects', async () => {
    await delay(API_DELAY)
    return HttpResponse.json({ projects })
  }),

  http.get('/api/projects/:id', async ({ params }) => {
    await delay(API_DELAY)
    const project = projects.find(p => p.id === params.id)
    
    if (!project) {
      return HttpResponse.json(
        { message: 'Project not found' },
        { status: 404 }
      )
    }
    
    return HttpResponse.json({ project })
  }),

  http.post('/api/projects', async ({ request }) => {
    await delay(API_DELAY)
    const input = await request.json() as CreateProjectInput
    
    const newProject: Project = {
      id: `project-${Date.now()}`,
      name: input.name,
      description: input.description,
      ownerId: 'user-1',
      memberIds: ['user-1'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    
    addProject(newProject)
    
    return HttpResponse.json({ project: newProject }, { status: 201 })
  }),

  // Task handlers
  http.get('/api/projects/:projectId/tasks', async ({ params }) => {
    await delay(API_DELAY)
    const projectTasks = tasks.filter(t => t.projectId === params.projectId)
    return HttpResponse.json({ tasks: projectTasks })
  }),

  http.post('/api/tasks', async ({ request }) => {
    await delay(API_DELAY)
    const input = await request.json() as CreateTaskInput
    
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: input.title,
      description: input.description,
      status: input.status,
      assigneeId: input.assigneeId,
      projectId: input.projectId,
      priority: input.priority,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    
    addTask(newTask)
    
    return HttpResponse.json({ task: newTask }, { status: 201 })
  }),

  http.patch('/api/tasks/:id', async ({ params, request }) => {
    await delay(API_DELAY)
    const updates = await request.json() as UpdateTaskInput
    const task = tasks.find(t => t.id === params.id)
    
    if (!task) {
      return HttpResponse.json(
        { message: 'Task not found' },
        { status: 404 }
      )
    }
    
    updateTask(params.id as string, updates)
    const updatedTask = tasks.find(t => t.id === params.id)
    
    return HttpResponse.json({ task: updatedTask })
  }),

  http.delete('/api/tasks/:id', async ({ params }) => {
    await delay(API_DELAY)
    const task = tasks.find(t => t.id === params.id)
    
    if (!task) {
      return HttpResponse.json(
        { message: 'Task not found' },
        { status: 404 }
      )
    }
    
    deleteTask(params.id as string)
    
    return HttpResponse.json({ success: true })
  }),

  // Users handler
  http.get('/api/users', async () => {
    await delay(API_DELAY)
    return HttpResponse.json({ users })
  }),
]
