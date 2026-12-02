import { useState } from 'react'
import type { Task, TaskInput } from '../interfaces/Task'
import { describeDue } from '../utils/date'
import { CATEGORY_LABEL, PRIORITY_LABEL } from '../utils/labels'
import { IconCheck, IconPencil, IconTrash } from './Icons'
import TaskForm from './TaskForm'

interface Props {
  task: Task
  assignees: string[]
  onToggle: (task: Task) => void
  onUpdate: (id: number, changes: Partial<TaskInput>) => Promise<boolean>
  onDelete: (task: Task) => void
}

const BAR: Record<Task['priority'], string> = { high: 'bg-high', medium: 'bg-medium', low: 'bg-low/60' }
const DUE_TONE = { overdue: 'text-overdue', today: 'text-today', soon: 'text-text', later: 'text-mute', done: 'text-faint' } as const

export default function TaskItem({ task, assignees, onToggle, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const done = task.status === 'completed'
  const due = describeDue(task.dueDate, done)

  if (editing) {
    return (
      <li className="animate-rise rounded-xl border border-line-strong bg-panel p-4">
        <TaskForm
          mode="edit"
          initial={task}
          assignees={assignees}
          onCancel={() => setEditing(false)}
          onSubmit={async (input) => {
            const ok = await onUpdate(task.id, input)
            if (ok) setEditing(false)
            return ok
          }}
        />
      </li>
    )
  }

  return (
    <li className="group relative flex gap-3 overflow-hidden rounded-xl border border-line bg-panel py-3.5 pr-2 pl-4 transition-colors duration-150 hover:border-line-strong">
      <span className={`absolute inset-y-0 left-0 w-[3px] ${done ? 'bg-line' : BAR[task.priority]}`} aria-hidden />

      <button
        type="button"
        onClick={() => onToggle(task)}
        role="checkbox"
        aria-checked={done}
        aria-label={done ? `"${task.title}" işini tekrar aç` : `"${task.title}" işini tamamlandı yap`}
        className={`mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-md border transition-[background-color,border-color,transform] duration-150 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal ${
          done ? 'border-signal bg-signal text-signal-ink' : 'border-line-strong hover:border-mute'
        }`}
      >
        {done && <IconCheck className="size-3.5" />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h3 className={`text-[15px] leading-snug font-medium break-words ${done ? 'text-faint line-through decoration-faint/60' : 'text-text'}`}>
            {task.title}
          </h3>
          {task.status === 'in-progress' && (
            <span className="rounded border border-medium/40 px-1.5 font-mono text-[10.5px] tracking-wide text-medium uppercase">Sürüyor</span>
          )}
        </div>

        {task.description && (
          <p className={`mt-1 line-clamp-2 text-[13px] leading-relaxed ${done ? 'text-faint' : 'text-mute'}`}>{task.description}</p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11.5px] text-mute">
          <span className="tracking-wide uppercase">{CATEGORY_LABEL[task.category]}</span>
          <span className="text-faint">@{task.assignee}</span>
          {due && <span className={DUE_TONE[due.tone]}>{due.text}</span>}
          {!done && <span className="sr-only">Öncelik: {PRIORITY_LABEL[task.priority]}</span>}
        </div>
      </div>

      <div className="flex shrink-0 items-start gap-0.5 opacity-100 transition-opacity duration-150 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
        <button type="button" className="icon-btn" onClick={() => setEditing(true)} aria-label={`"${task.title}" işini düzenle`}>
          <IconPencil className="size-4" />
        </button>
        <button type="button" className="icon-btn hover:!text-overdue" onClick={() => onDelete(task)} aria-label={`"${task.title}" işini sil`}>
          <IconTrash className="size-4" />
        </button>
      </div>
    </li>
  )
}
