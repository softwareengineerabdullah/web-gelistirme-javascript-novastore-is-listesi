import type { ToastData } from '../hooks/useToast'

export function Toast({ toast, onDismiss }: { toast: ToastData | null; onDismiss: () => void }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 flex justify-center px-4">
      {toast && (
        <div key={toast.id} className="animate-rise pointer-events-auto flex max-w-md items-center gap-4 rounded-xl border border-line-strong bg-raised py-2.5 pr-2.5 pl-4 text-sm shadow-2xl shadow-black/50">
          <span className="min-w-0 truncate">{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="shrink-0 rounded-md px-2.5 py-1 font-medium text-signal hover:bg-panel focus-visible:outline-2 focus-visible:outline-signal"
              onClick={() => { toast.action!.run(); onDismiss() }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
