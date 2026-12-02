import type { DataSourceSettings } from '../interfaces/TaskRepository'

const KEY = 'novastore.datasource.v1'
export const DEFAULT_API_URL = 'http://localhost:3000'

export function loadSettings(): DataSourceSettings {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || '')
    if (s && (s.kind === 'local' || s.kind === 'api') && typeof s.apiUrl === 'string') return s
  } catch {
    /* varsayılana düş */
  }
  return { kind: 'local', apiUrl: DEFAULT_API_URL }
}

export function saveSettings(s: DataSourceSettings) {
  localStorage.setItem(KEY, JSON.stringify(s))
}
