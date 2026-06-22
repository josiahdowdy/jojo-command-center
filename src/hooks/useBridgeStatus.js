import { useState, useEffect, useCallback } from 'react'

const BRIDGE_URL = 'http://localhost:4100'

// Talks to the local bridge server (server/bridge.js) that launches/stops
// sibling projects' dev servers. Polls /status so the UI reflects reality
// even if a server was started/stopped from outside this app.
export function useBridgeStatus(pollMs = 3000) {
  const [status, setStatus] = useState({})
  const [online, setOnline] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function poll() {
      try {
        const res = await fetch(`${BRIDGE_URL}/status`)
        if (!res.ok) throw new Error('bad status')
        const data = await res.json()
        if (!cancelled) { setStatus(data); setOnline(true) }
      } catch {
        if (!cancelled) setOnline(false)
      }
    }
    poll()
    const id = setInterval(poll, pollMs)
    return () => { cancelled = true; clearInterval(id) }
  }, [pollMs])

  const launch = useCallback(async (id, localPath, devCommand, devPort) => {
    const res = await fetch(`${BRIDGE_URL}/launch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, localPath, devCommand, devPort }),
    })
    const data = await res.json()
    if (res.ok) setStatus(prev => ({ ...prev, [id]: { running: true, port: data.port } }))
    return data
  }, [])

  const stop = useCallback(async (id) => {
    await fetch(`${BRIDGE_URL}/stop`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setStatus(prev => { const next = { ...prev }; delete next[id]; return next })
  }, [])

  const openFolder = useCallback(async (localPath) => {
    await fetch(`${BRIDGE_URL}/open-folder`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ localPath }),
    })
  }, [])

  return { status, online, launch, stop, openFolder }
}
