import type { Task } from '../interfaces/Task'
import { dayDiff, todayISO } from '../utils/date'

// Vardiya özeti: açık iş, bugün teslim, geciken, tamamlanma oranı
export default function StatsBar({ tasks }: { tasks: Task[] }) {
  const today = todayISO()
  const open = tasks.filter((t) => t.status !== 'completed')
  const dueToday = open.filter((t) => t.dueDate === today).length
  const overdue = open.filter((t) => t.dueDate && dayDiff(today, t.dueDate) < 0).length
  const done = tasks.length - open.length
  const rate = tasks.length ? Math.round((done / tasks.length) * 100) : 0

  const items = [
    { label: 'Açık iş', value: open.length, tone: 'text-text' },
    { label: 'Bugün teslim', value: dueToday, tone: dueToday ? 'text-today' : 'text-text' },
    { label: 'Geciken', value: overdue, tone: overdue ? 'text-overdue' : 'text-text' },
  ]

  return (
    <dl className="grid grid-cols-2 divide-line border-y border-line sm:grid-cols-4 sm:divide-x">
      {items.map((it) => (
        <div key={it.label} className="py-4 sm:px-5 sm:first:pl-0">
          <dt className="font-mono text-[11px] tracking-[0.08em] text-mute uppercase">{it.label}</dt>
          <dd className={`mt-1 font-display text-3xl font-semibold tabular-nums ${it.tone}`}>{it.value}</dd>
        </div>
      ))}
      <div className="py-4 sm:px-5">
        <dt className="font-mono text-[11px] tracking-[0.08em] text-mute uppercase">Tamamlanan</dt>
        <dd className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-3xl font-semibold tabular-nums">%{rate}</span>
          <span className="font-mono text-xs text-faint tabular-nums">{done}/{tasks.length}</span>
        </dd>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-line" aria-hidden>
          <div className="h-full rounded-full bg-signal transition-[width] duration-500" style={{ width: `${rate}%` }} />
        </div>
      </div>
    </dl>
  )
}
