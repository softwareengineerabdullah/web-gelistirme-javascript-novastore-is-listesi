import type { Task } from '../interfaces/Task'
import type { TaskRepository } from '../interfaces/TaskRepository'

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
  errors?: { field: string | null; message: string }[]
}

// TaskFlow API (Backend Geliştirme projesi) ile konuşan depo.
export function createApiTaskRepository(baseUrl: string): TaskRepository {
  const base = baseUrl.replace(/\/+$/, '')

  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    let res: Response
    try {
      res = await fetch(base + path, {
        ...init,
        headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
        signal: AbortSignal.timeout(5000),
      })
    } catch {
      throw new ApiUnavailableError(`TaskFlow API'ye ulaşılamadı (${base})`)
    }
    const body = (await res.json().catch(() => null)) as ApiResponse<T> | null
    if (!res.ok || !body?.success) {
      const detail = body?.errors?.map((e) => e.message).join(', ')
      throw new Error(detail || body?.message || `İstek başarısız (${res.status})`)
    }
    return body.data
  }

  return {
    kind: 'api',
    list: () => request<Task[]>('/tasks?limit=100'),
    create: (input) => request<Task>('/tasks', { method: 'POST', body: JSON.stringify(input) }),
    update: (id, changes) => request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
    remove: async (id) => {
      await request(`/tasks/${id}`, { method: 'DELETE' })
    },
    // API silineni geri yükleyemez; aynı içerikle yeniden oluşturulur (yeni id alır).
    restore: (task) => {
      const { title, description, status, priority, assignee, category, dueDate } = task
      return request<Task>('/tasks', { method: 'POST', body: JSON.stringify({ title, description, status, priority, assignee, category, dueDate }) })
    },
  }
}

export class ApiUnavailableError extends Error {}

export async function pingApi(baseUrl: string): Promise<boolean> {
  try {
    const res = await fetch(baseUrl.replace(/\/+$/, '') + '/health', { signal: AbortSignal.timeout(3000) })
    return res.ok
  } catch {
    return false
  }
}
