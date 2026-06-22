import { useState } from 'react'

const KEY = 'jojo_todos'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return []
}

export function useTodos() {
  const [todos, setTodos] = useState(load)

  function persist(next) {
    try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
  }

  function addTodo(title, projectId = '', dueDate = null) {
    if (!title.trim()) return
    const t = {
      id: `todo_${Date.now()}`,
      title: title.trim(),
      done: false,
      projectId,
      dueDate,
      notes: '',
      createdAt: Date.now(),
      doneAt: null,
    }
    setTodos(prev => {
      const next = [t, ...prev]
      persist(next)
      return next
    })
  }

  function toggleTodo(id) {
    setTodos(prev => {
      const next = prev.map(t =>
        t.id === id
          ? { ...t, done: !t.done, doneAt: !t.done ? Date.now() : null }
          : t
      )
      persist(next)
      return next
    })
  }

  function updateTodo(id, changes) {
    setTodos(prev => {
      const next = prev.map(t => t.id === id ? { ...t, ...changes } : t)
      persist(next)
      return next
    })
  }

  function deleteTodo(id) {
    setTodos(prev => {
      const next = prev.filter(t => t.id !== id)
      persist(next)
      return next
    })
  }

  function clearDone() {
    setTodos(prev => {
      const next = prev.filter(t => !t.done)
      persist(next)
      return next
    })
  }

  return { todos, addTodo, toggleTodo, updateTodo, deleteTodo, clearDone }
}
