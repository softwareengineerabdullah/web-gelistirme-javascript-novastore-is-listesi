import type { Task, TaskInput } from '../interfaces/Task'
import TaskItem from './TaskItem'

interface Props {
  tasks: Task[]
  totalCount: number
  loading: boolean
  assignees: string[]
  onToggle: (task: Task) => void
  onUpdate: (id: number, changes: Partial<TaskInput>) => Promise<boolean>
  onDelete: (task: Task) => void
  onClearFilters: () => void
}

export default function TaskList({ tasks, totalCount, loading, onClearFilters, ...itemProps }: Props) {
  if (loading) {
    return (
      <ul className="space-y-2" aria-busy>
        {[0, 1, 2].map((i) => <li key={i} className="h-[92px] animate-pulse rounded-xl border border-line bg-panel" />)}
      </ul>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line px-6 py-14 text-center">
        {totalCount === 0 ? (
          <>
            <p className="font-display text-lg">Liste boş</p>
            <p className="mt-1 text-sm text-mute">İlk işi soldaki formdan ekleyin.</p>
          </>
        ) : (
          <>
            <p className="font-display text-lg">Bu filtrede iş yok</p>
            <p className="mt-1 text-sm text-mute">Aramayı ya da kategori seçimini değiştirin.</p>
            <button type="button" className="btn-ghost mt-3 text-text" onClick={onClearFilters}>Filtreleri temizle</button>
          </>
        )}
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {tasks.map((t) => <TaskItem key={t.id} task={t} {...itemProps} />)}
    </ul>
  )
}
