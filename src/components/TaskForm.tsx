import { useId, useState, type FormEvent } from 'react'
import type { TaskCategory, TaskInput, TaskPriority, TaskStatus } from '../interfaces/Task'
import { CATEGORY_LABEL, PRIORITY_LABEL, STATUS_LABEL } from '../utils/labels'
import { IconPlus } from './Icons'

interface Props {
  mode: 'create' | 'edit'
  initial?: TaskInput
  assignees: string[]
  onSubmit: (input: TaskInput) => Promise<boolean>
  onCancel?: () => void
}

const EMPTY: TaskInput = { title: '', description: '', status: 'todo', priority: 'medium', assignee: '', category: 'stock', dueDate: null }
const PRIORITY_DOT: Record<TaskPriority, string> = { high: 'bg-high', medium: 'bg-medium', low: 'bg-low' }

// Ekleme ve düzenleme için ortak form. Kurallar TaskFlow API'siyle aynı.
export default function TaskForm({ mode, initial, assignees, onSubmit, onCancel }: Props) {
  const id = useId()
  const [form, setForm] = useState<TaskInput>(initial ?? EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof TaskInput, string>>>({})
  const [saving, setSaving] = useState(false)
  // Mobilde ekleme formu yalnızca başlık alanıyla başlar; odaklanınca açılır (masaüstünde hep açık).
  const [expanded, setExpanded] = useState(mode === 'edit')

  const set = <K extends keyof TaskInput>(key: K, value: TaskInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function validate(): boolean {
    const e: typeof errors = {}
    if (form.title.trim().length < 3) e.title = 'Başlık en az 3 karakter olmalı'
    if (!/^[a-z0-9._-]{2,30}$/.test(form.assignee.trim().toLocaleLowerCase('tr'))) e.assignee = 'Sorumlu: 2-30 karakter, boşluksuz (ör. ayse)'
    setErrors(e)
    if (e.assignee) setExpanded(true) // hatalı alan gizli kalmasın
    return Object.keys(e).length === 0
  }

  async function handleSubmit(ev: FormEvent) {
    ev.preventDefault()
    if (!validate()) return
    setSaving(true)
    const ok = await onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      assignee: form.assignee.trim().toLocaleLowerCase('tr'),
    })
    setSaving(false)
    if (ok && mode === 'create') setForm({ ...EMPTY, category: form.category, assignee: form.assignee })
    if (!ok) setExpanded(true)
  }

  const compact = mode === 'edit'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor={`${id}-title`} className={compact ? 'sr-only' : 'label'}>İş</label>
        <input
          id={`${id}-title`}
          className={`field ${compact ? '' : 'py-2.5 text-[15px]'}`}
          placeholder="Ne yapılması gerekiyor?"
          value={form.title}
          maxLength={100}
          autoFocus={compact}
          onChange={(e) => set('title', e.target.value)}
          onFocus={() => setExpanded(true)}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? `${id}-title-err` : undefined}
        />
        {errors.title && <p id={`${id}-title-err`} className="mt-1.5 text-xs text-overdue">{errors.title}</p>}
      </div>

      <div className={expanded ? 'space-y-4' : 'hidden space-y-4 lg:block'}>
        <div>
          <label htmlFor={`${id}-desc`} className="label">Not <span className="normal-case tracking-normal text-faint">(isteğe bağlı)</span></label>
          <textarea
            id={`${id}-desc`}
            className="field min-h-[64px] resize-y leading-relaxed"
            rows={2}
            maxLength={500}
            placeholder="Sipariş no, tedarikçi, ayrıntı…"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </div>

        <fieldset>
          <legend className="label">Kategori</legend>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-ink p-1">
            {(Object.keys(CATEGORY_LABEL) as TaskCategory[]).map((c) => (
              <label key={c} className="relative">
                <input type="radio" name={`${id}-cat`} className="peer sr-only" checked={form.category === c} onChange={() => set('category', c)} />
                <span className="block cursor-pointer rounded-md py-1.5 text-center text-sm text-mute transition-colors peer-checked:bg-raised peer-checked:text-text peer-focus-visible:ring-2 peer-focus-visible:ring-signal/50">
                  {CATEGORY_LABEL[c]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label">Öncelik</legend>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-ink p-1">
            {(['high', 'medium', 'low'] as TaskPriority[]).map((p) => (
              <label key={p} className="relative">
                <input type="radio" name={`${id}-pri`} className="peer sr-only" checked={form.priority === p} onChange={() => set('priority', p)} />
                <span className="flex cursor-pointer items-center justify-center gap-2 rounded-md py-1.5 text-sm text-mute transition-colors peer-checked:bg-raised peer-checked:text-text peer-focus-visible:ring-2 peer-focus-visible:ring-signal/50">
                  <span className={`size-2 rounded-full ${PRIORITY_DOT[p]}`} />
                  {PRIORITY_LABEL[p]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-who`} className="label">Sorumlu</label>
            <input
              id={`${id}-who`}
              className="field font-mono"
              placeholder="ayse"
              list={`${id}-people`}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={form.assignee}
              onChange={(e) => set('assignee', e.target.value)}
              aria-invalid={!!errors.assignee}
            />
            <datalist id={`${id}-people`}>{assignees.map((a) => <option key={a} value={a} />)}</datalist>
          </div>
          <div>
            <label htmlFor={`${id}-due`} className="label">Teslim</label>
            <input id={`${id}-due`} type="date" className="field font-mono" value={form.dueDate ?? ''} onChange={(e) => set('dueDate', e.target.value || null)} />
          </div>
        </div>
        {errors.assignee && <p className="-mt-2 text-xs text-overdue">{errors.assignee}</p>}

        {mode === 'edit' && (
          <div>
            <label htmlFor={`${id}-status`} className="label">Durum</label>
            <select id={`${id}-status`} className="field" value={form.status} onChange={(e) => set('status', e.target.value as TaskStatus)}>
              {(Object.keys(STATUS_LABEL) as TaskStatus[]).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
            </select>
          </div>
        )}
      </div>

      <div className={`flex gap-2 ${compact ? 'justify-end' : ''}`}>
        {onCancel && <button type="button" className="btn-ghost" onClick={onCancel}>Vazgeç</button>}
        <button type="submit" className={`btn-primary ${compact ? '' : 'w-full'}`} disabled={saving}>
          {mode === 'create' ? <><IconPlus className="size-4" /> Listeye ekle</> : 'Kaydet'}
        </button>
      </div>
    </form>
  )
}
