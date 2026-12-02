import type { Task, TaskFilters } from '../interfaces/Task'
import { PRIORITY_RANK } from './labels'

const norm = (s: string) => s.toLocaleLowerCase('tr')

// Filtre + arama + sıralama: saf fonksiyon, bileşenlerden bağımsız.
export function filterTasks(tasks: Task[], f: TaskFilters): Task[] {
  const q = norm(f.search.trim())
  const list = tasks.filter((t) => {
    if (f.status === 'active' && t.status === 'completed') return false
    if (f.status === 'completed' && t.status !== 'completed') return false
    if (f.category !== 'all' && t.category !== f.category) return false
    if (q && !norm(`${t.title} ${t.description} ${t.assignee}`).includes(q)) return false
    return true
  })

  return list.sort((a, b) => {
    // Tamamlananlar her zaman sonda
    if ((a.status === 'completed') !== (b.status === 'completed')) return a.status === 'completed' ? 1 : -1
    if (f.sort === 'priority') return PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || byDue(a, b)
    if (f.sort === 'dueDate') return byDue(a, b) || PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority]
    return b.createdAt.localeCompare(a.createdAt)
  })
}

function byDue(a: Task, b: Task) {
  if (a.dueDate === b.dueDate) return 0
  if (!a.dueDate) return 1
  if (!b.dueDate) return -1
  return a.dueDate.localeCompare(b.dueDate)
}
