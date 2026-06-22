import http from 'node:http'
import net from 'node:net'
import { spawn } from 'node:child_process'

// Local-only process launcher for sibling project folders. Binds to
// localhost so it's never reachable off this machine; there's no auth
// layer because this is single-user tooling, not a deployed service.
const PORT = process.env.BRIDGE_PORT || 4100
const procs = new Map() // id -> { child, port }

function getFreePort(preferred) {
  return new Promise((resolve) => {
    const probe = net.createServer()
    probe.unref()
    probe.on('error', () => {
      const fallback = net.createServer()
      fallback.unref()
      fallback.listen(0, () => {
        const p = fallback.address().port
        fallback.close(() => resolve(p))
      })
    })
    probe.listen(preferred || 0, () => {
      const p = probe.address().port
      probe.close(() => resolve(p))
    })
  })
}

// Not every dev server honors the PORT env var (e.g. a vite.config with no
// server.port override), so confirm by watching stdout/stderr for the port
// it actually bound to, falling back to our best guess after a timeout.
function watchForPort(child, fallbackPort, cb) {
  let done = false
  const finish = (port) => { if (!done) { done = true; cb(port) } }
  const scan = (chunk) => {
    const m = chunk.toString().match(/localhost:(\d{2,5})/)
    if (m) finish(parseInt(m[1], 10))
  }
  child.stdout?.on('data', scan)
  child.stderr?.on('data', scan)
  setTimeout(() => finish(fallbackPort), 4000)
}

function openPath(targetPath) {
  const cmd = process.platform === 'darwin' ? 'open'
            : process.platform === 'win32'  ? 'start'
            : 'xdg-open'
  spawn(cmd, [targetPath], { detached: true, stdio: 'ignore' }).unref()
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = ''
    req.on('data', c => { data += c })
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}) } catch (e) { reject(e) }
    })
    req.on('error', reject)
  })
}

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return }

  const url = new URL(req.url, `http://localhost:${PORT}`)

  try {
    if (req.method === 'GET' && url.pathname === '/status') {
      const status = {}
      for (const [id, p] of procs) status[id] = { running: true, port: p.port }
      return send(res, 200, status)
    }

    if (req.method === 'POST' && url.pathname === '/launch') {
      const { id, localPath, devCommand, devPort } = await readBody(req)
      if (!id || !localPath || !devCommand) {
        return send(res, 400, { error: 'id, localPath, and devCommand are required' })
      }

      const existing = procs.get(id)
      if (existing) return send(res, 200, { port: existing.port, alreadyRunning: true })

      const port = await getFreePort(devPort)
      const child = spawn(devCommand, {
        shell: true,
        cwd: localPath,
        env: { ...process.env, PORT: String(port) },
      })
      child.on('exit', () => procs.delete(id))
      child.on('error', () => procs.delete(id))

      procs.set(id, { child, port })

      watchForPort(child, port, (actualPort) => {
        const entry = procs.get(id)
        if (entry) entry.port = actualPort
        send(res, 200, { port: actualPort })
      })
      return
    }

    if (req.method === 'POST' && url.pathname === '/stop') {
      const { id } = await readBody(req)
      const entry = procs.get(id)
      if (entry) { entry.child.kill(); procs.delete(id) }
      return send(res, 200, { stopped: true })
    }

    if (req.method === 'POST' && url.pathname === '/open-folder') {
      const { localPath } = await readBody(req)
      if (!localPath) return send(res, 400, { error: 'localPath is required' })
      openPath(localPath)
      return send(res, 200, { opened: true })
    }

    // Spawns the Claude Code CLI headlessly and streams raw output back as
    // it's produced. No permission-skipping flag is passed — if the CLI
    // needs to ask for tool-use permission, there's no interactive TTY
    // attached here, so it will simply hang rather than auto-approve.
    if (req.method === 'POST' && url.pathname === '/claude') {
      const { localPath, prompt } = await readBody(req)
      if (!localPath || !prompt) return send(res, 400, { error: 'localPath and prompt are required' })

      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Transfer-Encoding': 'chunked' })
      const child = spawn('claude', ['-p', prompt], { cwd: localPath, shell: true })
      child.stdout.on('data', (chunk) => res.write(chunk))
      child.stderr.on('data', (chunk) => res.write(chunk))
      child.on('close', () => res.end())
      child.on('error', (err) => { res.write(`\n[bridge] failed to start claude: ${err.message}\n`); res.end() })
      // If the browser tab cancels or closes mid-stream, don't leave an
      // orphaned claude process running in the background.
      req.on('close', () => { if (!child.killed) child.kill() })
      return
    }

    send(res, 404, { error: 'not found' })
  } catch (err) {
    send(res, 500, { error: err.message })
  }
})

server.listen(PORT, () => {
  console.log(`[bridge] listening on http://localhost:${PORT}`)
})
