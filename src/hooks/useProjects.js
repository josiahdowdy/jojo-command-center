import { useState } from 'react'
import { PROJECTS } from '../constants/data'

const KEY = 'jojo_projects'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const stored = JSON.parse(raw)
      // Backfill registry fields (localPath/repoUrl/devCommand/devPort) for
      // projects saved before those fields existed, without touching
      // anything the user has already edited (status, progress, etc).
      return stored.map(p => {
        const seed = PROJECTS.find(sp => sp.id === p.id)
        if (!seed) return p
        return {
          ...p,
          localPath:  p.localPath  ?? seed.localPath  ?? null,
          repoUrl:    p.repoUrl    ?? seed.repoUrl    ?? null,
          devCommand: p.devCommand ?? seed.devCommand ?? null,
          devPort:    p.devPort    ?? seed.devPort    ?? null,
        }
      })
    }
  } catch {}
  return PROJECTS.map(p => ({ ...p }))
}

function persist(next) {
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
}

export function useProjects() {
  const [projects, setProjects] = useState(load)

  function updateProject(id, changes) {
    setProjects(prev => {
      const next = prev.map(p =>
        p.id === id ? { ...p, ...changes, updatedAt: Date.now() } : p
      )
      persist(next)
      return next
    })
  }

  // Single mechanism for both manual drag-reorder and sort presets — give
  // it the ids in the order you want, it rebuilds the array to match.
  function setProjectsOrder(orderedIds) {
    setProjects(prev => {
      const byId = new Map(prev.map(p => [p.id, p]))
      const next = orderedIds.map(id => byId.get(id)).filter(Boolean)
      prev.forEach(p => { if (!orderedIds.includes(p.id)) next.push(p) })
      persist(next)
      return next
    })
  }

  return { projects, updateProject, setProjectsOrder }
}
