import { useCallback, useEffect, useRef, useState } from 'react'

export interface ToastData {
  id: number
  message: string
  action?: { label: string; run: () => void }
}

// Ekranın altında kısa süreli bildirim (ör. "silindi — Geri al")
export function useToast(duration = 5000) {
  const [toast, setToast] = useState<ToastData | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const notify = useCallback(
    (message: string, action?: ToastData['action']) => {
      window.clearTimeout(timer.current)
      setToast({ id: Date.now(), message, action })
      timer.current = window.setTimeout(() => setToast(null), duration)
    },
    [duration],
  )
  const dismiss = useCallback(() => setToast(null), [])
  useEffect(() => () => window.clearTimeout(timer.current), [])

  return { toast, notify, dismiss }
}
