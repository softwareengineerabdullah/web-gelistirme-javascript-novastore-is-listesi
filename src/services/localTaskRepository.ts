import type { Task, TaskInput } from '../interfaces/Task'
import type { TaskRepository } from '../interfaces/TaskRepository'
import { createSeedTasks } from './seed'

const KEY = 'novastore.tasks.v1'

function read(): Task[] {
  const raw = localStorage.getItem(KEY)
  if (raw === null) {
    const seed = createSeedTasks()
    write(seed)
    return seed
  }
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return [] // bozuk veri: boş liste ile devam et
  }
}

function write(tasks: Task[]) {
  localStorage.setItem(KEY, JSON.stringify(tasks))
}

// Tarayıcının LocalStorage alanında çalışan depo. İnternet ya da sunucu gerektirmez.
export const localTaskRepository: TaskRepository = {
  kind: 'local',

  async list() {
    return read()
  },

  async create(input: TaskInput) {
    const tasks = read()
    const now = new Date().toISOString()
    const id = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1
    const task: Task = { id, ...input, createdAt: now, updatedAt: now }
    write([...tasks, task])
    return task
  },

  async update(id: number, changes: Partial<TaskInput>) {
    const tasks = read()
    const current = tasks.find((t) => t.id === id)
    if (!current) throw new Error('Görev bulunamadı')
    const updated: Task = { ...current, ...changes, updatedAt: new Date().toISOString() }
    write(tasks.map((t) => (t.id === id ? updated : t)))
    return updated
  },

  async remove(id: number) {
    write(read().filter((t) => t.id !== id))
  },

  async restore(task: Task) {
    write([...read().filter((t) => t.id !== task.id), task])
    return task
  },
}

export function resetLocalTasks() {
  localStorage.removeItem(KEY)
}
