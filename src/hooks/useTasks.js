import { useState } from 'react'

const KEY = 'jojo_tasks'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return []
}

export function useTasks() {
  const [tasks, setTasks] = useState(load)

  function persist(next) {
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
  }

  function addTask(column, title, projectId = '') {
    const t = {
      id: `task_${Date.now()}`,
      title: title.trim(),
      projectId,
      notes: '',
      column,
      createdAt: Date.now(),
    }
    setTasks(prev => {
      const next = [...prev, t]
      persist(next)
      return next
    })
  }

  function updateTask(id, changes) {
    setTasks(prev => {
      const next = prev.map(t => t.id === id ? { ...t, ...changes } : t)
      persist(next)
      return next
    })
  }

  function moveTask(id, newColumn) {
    setTasks(prev => {
      const next = prev.map(t => t.id === id ? { ...t, column: newColumn } : t)
      persist(next)
      return next
    })
  }

  function deleteTask(id) {
    setTasks(prev => {
      const next = prev.filter(t => t.id !== id)
      persist(next)
      return next
    })
  }

  return { tasks, addTask, updateTask, moveTask, deleteTask }
}
