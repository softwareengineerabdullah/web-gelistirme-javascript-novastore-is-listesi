import type { TaskCategory, TaskPriority, TaskStatus } from '../interfaces/Task'

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'Yapılacak',
  'in-progress': 'Sürüyor',
  completed: 'Tamamlandı',
}

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  high: 'Yüksek',
  medium: 'Orta',
  low: 'Düşük',
}

export const CATEGORY_LABEL: Record<TaskCategory, string> = {
  stock: 'Stok',
  order: 'Sipariş',
  general: 'Genel',
}

export const PRIORITY_RANK: Record<TaskPriority, number> = { high: 3, medium: 2, low: 1 }
