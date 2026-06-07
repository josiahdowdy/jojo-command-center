import { useState } from 'react'
import { PROJECTS } from '../constants/data'

const KEY = 'jojo_projects'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return PROJECTS.map(p => ({ ...p }))
}

export function useProjects() {
  const [projects, setProjects] = useState(load)

  function updateProject(id, changes) {
    setProjects(prev => {
      const next = prev.map(p =>
        p.id === id ? { ...p, ...changes, updatedAt: Date.now() } : p
      )
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }

  return { projects, updateProject }
}
