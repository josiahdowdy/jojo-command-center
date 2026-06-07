import { useState, useMemo } from 'react'

const KEY = 'jojo_logs'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return []
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export function useLogs() {
  const [logs, setLogs] = useState(load)

  function addLog(entry) {
    const newLog = {
      id: `log_${Date.now()}`,
      date: todayStr(),
      projectId: '',
      did: '',
      next: '',
      blockers: '',
      createdAt: Date.now(),
      ...entry,
    }
    setLogs(prev => {
      const next = [newLog, ...prev]
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }

  function deleteLog(id) {
    setLogs(prev => {
      const next = prev.filter(l => l.id !== id)
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }

  // Streak = consecutive days from today going backwards where ≥1 log exists
  const streak = useMemo(() => {
    const dateSet = new Set(logs.map(l => l.date))
    let count = 0
    const d = new Date()
    while (true) {
      const ds = d.toISOString().slice(0, 10)
      if (dateSet.has(ds)) {
        count++
        d.setDate(d.getDate() - 1)
      } else {
        break
      }
    }
    return count
  }, [logs])

  return { logs, addLog, deleteLog, streak }
}
