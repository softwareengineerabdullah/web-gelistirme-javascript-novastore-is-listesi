import { useEffect, useRef, useState } from 'react'
import type { DataSourceSettings } from '../interfaces/TaskRepository'
import { pingApi } from '../services/apiTaskRepository'
import { IconChevron, IconDatabase, IconServer } from './Icons'

interface Props {
  settings: DataSourceSettings
  onChange: (s: DataSourceSettings) => void
}

// Veri kaynağı seçimi: tarayıcı (LocalStorage, varsayılan) veya TaskFlow API
export default function DataSourceMenu({ settings, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState(settings.apiUrl)
  const [state, setState] = useState<'idle' | 'checking' | 'fail'>('idle')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  async function connect() {
    setState('checking')
    const ok = await pingApi(url)
    if (ok) {
      onChange({ kind: 'api', apiUrl: url })
      setState('idle')
      setOpen(false)
    } else setState('fail')
  }

  const isApi = settings.kind === 'api'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[13px] text-mute transition-colors duration-150 hover:border-line-strong hover:text-text focus-visible:outline-2 focus-visible:outline-signal"
      >
        <span className={`size-1.5 rounded-full ${isApi ? 'bg-signal' : 'bg-mute'}`} />
        {isApi ? 'TaskFlow API' : 'Tarayıcıda saklanıyor'}
        <IconChevron className={`size-3.5 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div role="dialog" aria-label="Veri kaynağı" className="animate-rise absolute right-0 z-20 mt-2 w-[320px] max-w-[calc(100vw-2rem)] rounded-xl border border-line-strong bg-raised p-2 shadow-2xl shadow-black/50">
          <button
            type="button"
            onClick={() => { onChange({ ...settings, kind: 'local' }); setOpen(false) }}
            className={`flex w-full gap-3 rounded-lg p-3 text-left transition-colors hover:bg-panel ${!isApi ? 'bg-panel' : ''}`}
          >
            <IconDatabase className="mt-0.5 size-4 shrink-0 text-mute" />
            <span>
              <span className="block text-sm text-text">Tarayıcı (LocalStorage)</span>
              <span className="block text-xs leading-relaxed text-mute">Kurulum gerekmez. Veriler bu cihazda kalır.</span>
            </span>
          </button>

          <div className={`rounded-lg p-3 ${isApi ? 'bg-panel' : ''}`}>
            <div className="flex gap-3">
              <IconServer className="mt-0.5 size-4 shrink-0 text-mute" />
              <div className="min-w-0 flex-1">
                <span className="block text-sm text-text">TaskFlow API</span>
                <span className="block text-xs leading-relaxed text-mute">Backend projesindeki REST API'ye bağlanır. Önce orada <code className="font-mono text-text">npm start</code> çalıştırın.</span>
                <div className="mt-2.5 flex gap-1.5">
                  <input
                    className="field py-1.5 font-mono text-xs"
                    value={url}
                    onChange={(e) => { setUrl(e.target.value); setState('idle') }}
                    aria-label="API adresi"
                    spellCheck={false}
                  />
                  <button type="button" className="btn-primary px-3 py-1.5 text-xs" onClick={connect} disabled={state === 'checking'}>
                    {state === 'checking' ? '…' : 'Bağlan'}
                  </button>
                </div>
                {state === 'fail' && (
                  <p className="mt-1.5 text-xs leading-relaxed text-overdue" role="alert">
                    API yanıt vermedi. Sunucu çalışıyor mu? Tarayıcı “yerel ağ erişimi” izni sorduysa <b>İzin ver</b> deyip tekrar deneyin.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
