import type { Task, TaskInput } from './Task'

// Veri kaynağından bağımsız ortak sözleşme.
// LocalStorage ve TaskFlow API depoları bu arayüzü uygular; arayüz bileşenleri hangisinin kullanıldığını bilmez.
export interface TaskRepository {
  readonly kind: DataSourceKind
  list(): Promise<Task[]>
  create(input: TaskInput): Promise<Task>
  update(id: number, changes: Partial<TaskInput>): Promise<Task>
  remove(id: number): Promise<void>
  restore(task: Task): Promise<Task> // silmeyi geri al
}

export type DataSourceKind = 'local' | 'api'

export interface DataSourceSettings {
  kind: DataSourceKind
  apiUrl: string
}
