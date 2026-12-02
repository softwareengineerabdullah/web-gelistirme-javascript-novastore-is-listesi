import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Task, TaskInput } from '../interfaces/Task'
import type { DataSourceSettings, TaskRepository } from '../interfaces/TaskRepository'
import { localTaskRepository } from '../services/localTaskRepository'
import { ApiUnavailableError, createApiTaskRepository } from '../services/apiTaskRepository'
import { loadSettings, saveSettings } from '../services/settings'

type Notify = (message: string, action?: { label: string; run: () => void }) => void

// Görev listesinin tüm durumu ve CRUD işlemleri burada.
export function useTasks(notify: Notify) {
  const [settings, setSettings] = useState<DataSourceSettings>(loadSettings)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const repo: TaskRepository = useMemo(
    () => (settings.kind === 'api' ? createApiTaskRepository(settings.apiUrl) : localTaskRepository),
    [settings],
  )

  const changeSettings = useCallback(
    (next: DataSourceSettings) => {
      saveSettings(next)
      if (next.kind !== settings.kind || next.apiUrl !== settings.apiUrl) {
        setLoading(true) // yeni kaynak yüklenene kadar iskelet göster
        setSettings(next)
      }
    },
    [settings],
  )

  // API'ye ulaşılamazsa sessizce LocalStorage'a dön
  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiUnavailableError) {
        changeSettings({ ...settings, kind: 'local' })
        notify(`${err.message}. Tarayıcı verisine geçildi.`)
      } else {
        notify(err instanceof Error ? err.message : 'Beklenmeyen bir hata oluştu')
      }
    },
    [changeSettings, notify, settings],
  )

  useEffect(() => {
    let cancelled = false
    repo
      .list()
      .then((list) => !cancelled && setTasks(list))
      .catch((err) => !cancelled && handleError(err))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
    // handleError her ayar değişiminde yenilenir; yalnızca depo değişince yeniden yükle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo])

  const addTask = useCallback(
    async (input: TaskInput) => {
      try {
        const task = await repo.create(input)
        setTasks((prev) => [...prev, task])
        return true
      } catch (err) {
        handleError(err)
        return false
      }
    },
    [repo, handleError],
  )

  const updateTask = useCallback(
    async (id: number, changes: Partial<TaskInput>) => {
      try {
        const task = await repo.update(id, changes)
        setTasks((prev) => prev.map((t) => (t.id === id ? task : t)))
        return true
      } catch (err) {
        handleError(err)
        return false
      }
    },
    [repo, handleError],
  )

  const toggleDone = useCallback(
    (task: Task) => updateTask(task.id, { status: task.status === 'completed' ? 'todo' : 'completed' }),
    [updateTask],
  )

  const deleteTask = useCallback(
    async (task: Task) => {
      try {
        await repo.remove(task.id)
        setTasks((prev) => prev.filter((t) => t.id !== task.id))
        notify(`"${task.title}" silindi`, {
          label: 'Geri al',
          run: async () => {
            try {
              const restored = await repo.restore(task)
              setTasks((prev) => [...prev, restored])
            } catch (err) {
              handleError(err)
            }
          },
        })
      } catch (err) {
        handleError(err)
      }
    },
    [repo, notify, handleError],
  )

  const reload = useCallback(async () => {
    setLoading(true)
    try {
      setTasks(await repo.list())
    } catch (err) {
      handleError(err)
    } finally {
      setLoading(false)
    }
  }, [repo, handleError])

  return { tasks, loading, settings, changeSettings, addTask, updateTask, toggleDone, deleteTask, reload }
}
