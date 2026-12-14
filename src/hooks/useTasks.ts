import { useCallback, useEffect, useRef, useState } from 'react'
import type { Task, TaskInput } from '../interfaces/Task'
import type { TaskRepository } from '../interfaces/TaskRepository'
import { localTaskRepository } from '../services/localTaskRepository'

type Notify = (message: string, action?: { label: string; run: () => void }) => void

const repo: TaskRepository = localTaskRepository

export function useTasks(notify: Notify) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const handleError = useCallback(
    (err: unknown) => {
      notify(err instanceof Error ? err.message : 'Beklenmeyen bir hata oluştu')
    },
    [notify],
  )

  const handleErrorRef = useRef(handleError)
  useEffect(() => {
    handleErrorRef.current = handleError
  }, [handleError])

  useEffect(() => {
    let cancelled = false
    repo
      .list()
      .then((list) => !cancelled && setTasks(list))
      .catch((err) => !cancelled && handleErrorRef.current(err))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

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
    [handleError],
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
    [handleError],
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
    [notify, handleError],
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
  }, [handleError])

  return { tasks, loading, addTask, updateTask, toggleDone, deleteTask, reload }
}
