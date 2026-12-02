// Görev veri modeli — TaskFlow API'siyle aynı alanlar.
export type TaskStatus = 'todo' | 'in-progress' | 'completed'
export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskCategory = 'stock' | 'order' | 'general'

export interface Task {
  id: number
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  assignee: string
  category: TaskCategory
  dueDate: string | null // YYYY-AA-GG
  createdAt: string
  updatedAt: string
}

// Formdan gelen, henüz kaydedilmemiş görev
export type TaskInput = Pick<Task, 'title' | 'description' | 'status' | 'priority' | 'assignee' | 'category' | 'dueDate'>

export type StatusFilter = 'all' | 'active' | 'completed'
export type SortKey = 'newest' | 'dueDate' | 'priority'

export interface TaskFilters {
  status: StatusFilter
  category: TaskCategory | 'all'
  search: string
  sort: SortKey
}
