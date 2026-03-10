import { User, Project, Task } from '../types'

export const mockUsers: User[] = [
  {
    id: 'user-1',
    email: 'john@example.com',
    name: 'John Doe',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=john',
    role: 'admin',
  },
  {
    id: 'user-2',
    email: 'jane@example.com',
    name: 'Jane Smith',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jane',
    role: 'member',
  },
  {
    id: 'user-3',
    email: 'bob@example.com',
    name: 'Bob Wilson',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
    role: 'viewer',
  },
]

export const mockProjects: Project[] = [
  {
    id: 'project-1',
    name: 'Website Redesign',
    description: 'Complete overhaul of the company website with modern design',
    ownerId: 'user-1',
    memberIds: ['user-1', 'user-2', 'user-3'],
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-20T14:30:00Z',
  },
  {
    id: 'project-2',
    name: 'Mobile App Development',
    description: 'Build iOS and Android apps for our platform',
    ownerId: 'user-1',
    memberIds: ['user-1', 'user-2'],
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-02-10T11:00:00Z',
  },
  {
    id: 'project-3',
    name: 'API Integration',
    description: 'Integrate third-party APIs for payment and analytics',
    ownerId: 'user-2',
    memberIds: ['user-2', 'user-3'],
    createdAt: '2024-02-15T08:00:00Z',
    updatedAt: '2024-02-20T16:00:00Z',
  },
]

export const mockTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Design homepage mockup',
    description: 'Create initial mockup for the new homepage design',
    status: 'done',
    assigneeId: 'user-2',
    projectId: 'project-1',
    createdAt: '2024-01-16T10:00:00Z',
    updatedAt: '2024-01-18T15:00:00Z',
    priority: 'high',
  },
  {
    id: 'task-2',
    title: 'Implement responsive navigation',
    description: 'Build responsive navigation component with mobile menu',
    status: 'in-progress',
    assigneeId: 'user-1',
    projectId: 'project-1',
    createdAt: '2024-01-17T09:00:00Z',
    updatedAt: '2024-01-19T12:00:00Z',
    priority: 'high',
  },
  {
    id: 'task-3',
    title: 'Set up CI/CD pipeline',
    description: 'Configure GitHub Actions for automated testing and deployment',
    status: 'backlog',
    assigneeId: null,
    projectId: 'project-1',
    createdAt: '2024-01-18T14:00:00Z',
    updatedAt: '2024-01-18T14:00:00Z',
    priority: 'medium',
  },
  {
    id: 'task-4',
    title: 'Write unit tests for auth',
    description: 'Add comprehensive unit tests for authentication module',
    status: 'backlog',
    assigneeId: 'user-3',
    projectId: 'project-1',
    createdAt: '2024-01-19T10:00:00Z',
    updatedAt: '2024-01-19T10:00:00Z',
    priority: 'low',
  },
  {
    id: 'task-5',
    title: 'Design app architecture',
    description: 'Plan the overall architecture for the mobile application',
    status: 'done',
    assigneeId: 'user-1',
    projectId: 'project-2',
    createdAt: '2024-02-02T09:00:00Z',
    updatedAt: '2024-02-05T17:00:00Z',
    priority: 'high',
  },
  {
    id: 'task-6',
    title: 'Set up React Native project',
    description: 'Initialize React Native project with TypeScript configuration',
    status: 'in-progress',
    assigneeId: 'user-2',
    projectId: 'project-2',
    createdAt: '2024-02-06T10:00:00Z',
    updatedAt: '2024-02-08T14:00:00Z',
    priority: 'high',
  },
  {
    id: 'task-7',
    title: 'Research payment providers',
    description: 'Compare Stripe, PayPal, and other payment providers',
    status: 'done',
    assigneeId: 'user-2',
    projectId: 'project-3',
    createdAt: '2024-02-16T09:00:00Z',
    updatedAt: '2024-02-17T16:00:00Z',
    priority: 'medium',
  },
  {
    id: 'task-8',
    title: 'Implement Stripe integration',
    description: 'Add Stripe payment processing to the checkout flow',
    status: 'backlog',
    assigneeId: 'user-3',
    projectId: 'project-3',
    createdAt: '2024-02-18T11:00:00Z',
    updatedAt: '2024-02-18T11:00:00Z',
    priority: 'high',
  },
]

// Mutable state for the mock server
export let users = [...mockUsers]
export let projects = [...mockProjects]
export let tasks = [...mockTasks]

export function resetMockData() {
  users = [...mockUsers]
  projects = [...mockProjects]
  tasks = [...mockTasks]
}

export function addTask(task: Task) {
  tasks = [...tasks, task]
}

export function updateTask(id: string, updates: Partial<Task>) {
  tasks = tasks.map(t => t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t)
}

export function deleteTask(id: string) {
  tasks = tasks.filter(t => t.id !== id)
}

export function addProject(project: Project) {
  projects = [...projects, project]
}
