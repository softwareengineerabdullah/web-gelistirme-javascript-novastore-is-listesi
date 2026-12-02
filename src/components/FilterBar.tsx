import type { SortKey, StatusFilter, TaskCategory, TaskFilters } from '../interfaces/Task'
import { CATEGORY_LABEL } from '../utils/labels'
import { IconSearch } from './Icons'

interface Props {
  filters: TaskFilters
  counts: Record<StatusFilter, number>
  onChange: (f: TaskFilters) => void
}

const TABS: { key: StatusFilter; label: string }[] = [
  { key: 'active', label: 'Aktif' },
  { key: 'completed', label: 'Tamamlanan' },
  { key: 'all', label: 'Tümü' },
]

export default function FilterBar({ filters, counts, onChange }: Props) {
  const set = (patch: Partial<TaskFilters>) => onChange({ ...filters, ...patch })

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div role="tablist" aria-label="Duruma göre" className="flex gap-5 border-b border-line">
          {TABS.map((t) => {
            const active = filters.status === t.key
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={active}
                onClick={() => set({ status: t.key })}
                className={`relative -mb-px flex items-baseline gap-1.5 pb-2.5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-signal ${
                  active ? 'text-text' : 'text-mute hover:text-text'
                }`}
              >
                {t.label}
                <span className="font-mono text-[11px] text-faint tabular-nums">{counts[t.key]}</span>
                {active && <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-signal" />}
              </button>
            )
          })}
        </div>

        <label className="flex items-center gap-2 text-xs text-mute">
          <span className="font-mono tracking-[0.08em] uppercase">Sırala</span>
          <select className="field w-auto py-1.5 pr-8 text-sm" value={filters.sort} onChange={(e) => set({ sort: e.target.value as SortKey })}>
            <option value="dueDate">Teslim tarihi</option>
            <option value="priority">Öncelik</option>
            <option value="newest">Son eklenen</option>
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            className="field pl-9"
            placeholder="İş, not veya kişi ara"
            aria-label="Görevlerde ara"
            value={filters.search}
            onChange={(e) => set({ search: e.target.value })}
          />
        </div>
        <div className="flex gap-1" role="group" aria-label="Kategori">
          {(['all', 'stock', 'order', 'general'] as const).map((c) => {
            const active = filters.category === c
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => set({ category: c as TaskCategory | 'all' })}
                className={`rounded-full border px-3 py-1.5 text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-signal ${
                  active ? 'border-text bg-text text-ink' : 'border-line text-mute hover:border-line-strong hover:text-text'
                }`}
              >
                {c === 'all' ? 'Hepsi' : CATEGORY_LABEL[c]}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
