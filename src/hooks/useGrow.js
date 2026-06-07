import { useState } from 'react'

const KEY = 'jojo_learning'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return []
}

function persist(items) {
  try { localStorage.setItem(KEY, JSON.stringify(items)) } catch {}
}

export function useGrow() {
  const [items, setItems] = useState(load)

  function addItem({ topic, source, notes }) {
    const item = {
      id:        `learn_${Date.now()}`,
      topic:     topic.trim(),
      source:    source?.trim() || '',
      notes:     notes?.trim()  || '',
      status:    'active',        // 'active' | 'queue' | 'done'
      createdAt: Date.now(),
    }
    setItems(prev => {
      const next = [item, ...prev]
      persist(next)
      return next
    })
  }

  function updateItem(id, changes) {
    setItems(prev => {
      const next = prev.map(i => i.id === id ? { ...i, ...changes } : i)
      persist(next)
      return next
    })
  }

  function deleteItem(id) {
    setItems(prev => {
      const next = prev.filter(i => i.id !== id)
      persist(next)
      return next
    })
  }

  return { items, addItem, updateItem, deleteItem }
}
