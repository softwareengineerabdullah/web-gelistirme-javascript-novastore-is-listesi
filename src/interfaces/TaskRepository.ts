import type { Task, TaskInput } from './Task'

export interface TaskRepository {
  list(): Promise<Task[]>
  create(input: TaskInput): Promise<Task>
  update(id: number, changes: Partial<TaskInput>): Promise<Task>
  remove(id: number): Promise<void>
  restore(task: Task): Promise<Task>
}
