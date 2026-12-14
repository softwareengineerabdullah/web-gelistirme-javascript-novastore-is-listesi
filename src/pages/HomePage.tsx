import { useMemo, useState } from 'react'
import type { StatusFilter, TaskFilters } from '../interfaces/Task'
import { useTasks } from '../hooks/useTasks'
import { filterTasks } from '../utils/filterTasks'
import { formatLongToday } from '../utils/date'
import FilterBar from '../components/FilterBar'
import StatsBar from '../components/StatsBar'
import TaskForm from '../components/TaskForm'
import TaskList from '../components/TaskList'
import { Toast } from '../components/Toast'
import { useToast } from '../hooks/useToast'

const DEFAULT_FILTERS: TaskFilters = { status: 'active', category: 'all', search: '', sort: 'dueDate' }

export default function HomePage() {
  const { toast, notify, dismiss } = useToast()
  const { tasks, loading, addTask, updateTask, toggleDone, deleteTask } = useTasks(notify)
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS)

  const visible = useMemo(() => filterTasks(tasks, filters), [tasks, filters])
  const assignees = useMemo(() => [...new Set(tasks.map((t) => t.assignee))].sort(), [tasks])
  const counts: Record<StatusFilter, number> = useMemo(() => {
    const scoped = filterTasks(tasks, { ...filters, status: 'all' })
    const done = scoped.filter((t) => t.status === 'completed').length
    return { all: scoped.length, active: scoped.length - done, completed: done }
  }, [tasks, filters])

  return (
    <div className="mx-auto max-w-[1120px] px-4 pt-8 pb-24 sm:px-6 lg:pt-12">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.14em] text-mute uppercase">
            NovaStore <span className="text-faint">/</span> Operasyon
          </p>
          <h1 className="mt-1 font-display text-[40px] leading-none font-bold tracking-[-0.02em] sm:text-5xl">İş Listesi</h1>
          <p className="mt-2 text-sm text-mute first-letter:uppercase">{formatLongToday()}</p>
        </div>
        <span className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] text-mute">
          <span className="size-1.5 rounded-full bg-mute" />
          Tarayıcıda saklanıyor
        </span>
      </header>

      <div className="mt-8">
        <StatsBar tasks={tasks} />
      </div>

      <main className="mt-8 grid gap-8 lg:grid-cols-[340px_1fr] lg:gap-10">
        <section aria-labelledby="new-task" className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-2xl border border-line bg-panel p-5">
            <h2 id="new-task" className="mb-4 font-display text-xl font-semibold">Yeni iş</h2>
            <TaskForm mode="create" assignees={assignees} onSubmit={addTask} />
          </div>
        </section>

        <section aria-label="İşler" className="min-w-0 space-y-4">
          <FilterBar filters={filters} counts={counts} onChange={setFilters} />
          <TaskList
            tasks={visible}
            totalCount={tasks.length}
            loading={loading}
            assignees={assignees}
            onToggle={toggleDone}
            onUpdate={updateTask}
            onDelete={deleteTask}
            onClearFilters={() => setFilters({ ...DEFAULT_FILTERS, status: filters.status })}
          />
        </section>
      </main>

      <footer className="mt-16 border-t border-line pt-5 font-mono text-[11px] text-faint">
        NovaStore İş Listesi · React + TypeScript + Tailwind CSS · Software Persona Web Geliştirme projesi · Abdullah Tolak
      </footer>

      <Toast toast={toast} onDismiss={dismiss} />
    </div>
  )
}
