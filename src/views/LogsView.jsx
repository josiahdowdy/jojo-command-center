import { useState } from 'react'
import { Trash2, Flame, Plus, ChevronDown, ChevronUp } from 'lucide-react'

const inputCls = 'w-full font-mono text-xs border border-forge-600 text-ash-300 px-3 py-2 focus:outline-none focus:border-ember-700 resize-none placeholder-ash-700 leading-relaxed'
const inputStyle = { background: '#1c1916' }

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

function formatDate(ds) {
  const d = new Date(ds + 'T12:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()
}

function groupByDate(logs) {
  const groups = {}
  logs.forEach(log => {
    if (!groups[log.date]) groups[log.date] = []
    groups[log.date].push(log)
  })
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a))
}

function LogEntry({ log, projects, onDelete }) {
  const [expanded, setExpanded] = useState(true)
  const project = projects.find(p => p.id === log.projectId)

  return (
    <div className="border border-forge-700/40 p-4" style={{ background: '#141210' }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {project && (
            <span className="text-sm leading-none shrink-0">{project.emoji}</span>
          )}
          <span className="font-mono text-[10px] text-ash-600 tracking-wider">
            {project ? project.name : 'General'}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setExpanded(e => !e)}
            className="text-ash-700 hover:text-ash-500 transition-colors"
          >
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          <button
            onClick={() => onDelete(log.id)}
            className="text-ash-700 hover:text-ember-500 transition-colors"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 space-y-2.5">
          {log.did && (
            <div>
              <span className="font-mono text-[9px] text-ember-600/60 tracking-widest uppercase block mb-1">
                ✓ Accomplished
              </span>
              <p className="font-sans text-xs text-ash-400 leading-relaxed">{log.did}</p>
            </div>
          )}
          {log.next && (
            <div>
              <span className="font-mono text-[9px] text-ember-600/60 tracking-widest uppercase block mb-1">
                → Next
              </span>
              <p className="font-sans text-xs text-ash-400 leading-relaxed">{log.next}</p>
            </div>
          )}
          {log.blockers && (
            <div>
              <span className="font-mono text-[9px] text-ash-700 tracking-widest uppercase block mb-1">
                ⚠ Blockers
              </span>
              <p className="font-sans text-xs text-ash-500 leading-relaxed">{log.blockers}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function LogsView({ projects, logs, onAddLog, onDeleteLog, streak }) {
  const [showForm, setShowForm] = useState(logs.length === 0)
  const [form, setForm] = useState({
    date: todayStr(),
    projectId: '',
    did: '',
    next: '',
    blockers: '',
  })
  const [error, setError] = useState('')

  function set(field, val) {
    setForm(f => ({ ...f, [field]: val }))
    if (error) setError('')
  }

  function submit(e) {
    e.preventDefault()
    if (!form.did.trim()) { setError('What did you accomplish? (required)'); return }
    onAddLog({
      date: form.date || todayStr(),
      projectId: form.projectId,
      did: form.did.trim(),
      next: form.next.trim(),
      blockers: form.blockers.trim(),
    })
    setForm({ date: todayStr(), projectId: '', did: '', next: '', blockers: '' })
    setShowForm(false)
    setError('')
  }

  const grouped = groupByDate(logs)
  const today = todayStr()
  const loggedToday = logs.some(l => l.date === today)

  return (
    <div>
      {/* Streak + header */}
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="font-mono text-xs tracking-[0.25em] text-ash-500 mb-1">DAILY LOGS</h2>
          <p className="font-mono text-[10px] text-ash-700">
            {logs.length} {logs.length === 1 ? 'entry' : 'entries'} total
          </p>
        </div>
        <div className="flex items-center gap-3">
          {streak > 0 && (
            <div className="flex items-center gap-2 border border-ember-700/40 px-3 py-2" style={{ background: '#141210' }}>
              <Flame size={13} className="text-ember-500" />
              <div>
                <span className="font-mono text-sm text-ember-300">{streak}</span>
                <span className="font-mono text-[10px] text-ash-600 ml-1.5">
                  {streak === 1 ? 'day streak' : 'day streak'}
                </span>
              </div>
            </div>
          )}
          {!loggedToday && !showForm && (
            <div className="font-mono text-[10px] text-ash-700 border border-forge-700/40 px-3 py-2">
              No log today yet
            </div>
          )}
          {loggedToday && !showForm && (
            <div className="font-mono text-[10px] text-ember-600/60 border border-ember-700/20 px-3 py-2">
              ✓ Logged today
            </div>
          )}
        </div>
      </div>

      {/* Add log toggle */}
      <button
        onClick={() => setShowForm(s => !s)}
        className="flex items-center gap-2 font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors border border-forge-700/40 hover:border-ember-700/30 px-3 py-2 mb-5"
      >
        <Plus size={10} />
        {showForm ? 'CANCEL' : 'NEW LOG ENTRY'}
      </button>

      {/* Log form */}
      {showForm && (
        <form
          onSubmit={submit}
          className="border border-forge-700/60 p-5 mb-6 space-y-4"
          style={{ background: '#141210' }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] text-ash-500 tracking-[0.2em]">NEW ENTRY</span>
          </div>

          {/* Date */}
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">DATE</label>
            <input
              type="date"
              value={form.date}
              max={todayStr()}
              onChange={e => set('date', e.target.value)}
              className={inputCls}
              style={inputStyle}
            />
          </div>

          {/* Project */}
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">PROJECT (optional)</label>
            <select
              value={form.projectId}
              onChange={e => set('projectId', e.target.value)}
              className={inputCls}
              style={inputStyle}
            >
              <option value="">— General / No project</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.emoji} {p.name}</option>
              ))}
            </select>
          </div>

          {/* Did */}
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">
              WHAT I ACCOMPLISHED <span className="text-ember-700">*</span>
            </label>
            <textarea
              rows={3}
              value={form.did}
              onChange={e => set('did', e.target.value)}
              placeholder="What did you get done today?"
              className={inputCls}
              style={inputStyle}
            />
          </div>

          {/* Next */}
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">WHAT'S NEXT</label>
            <textarea
              rows={2}
              value={form.next}
              onChange={e => set('next', e.target.value)}
              placeholder="What's the immediate next step?"
              className={inputCls}
              style={inputStyle}
            />
          </div>

          {/* Blockers */}
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">BLOCKERS (optional)</label>
            <textarea
              rows={2}
              value={form.blockers}
              onChange={e => set('blockers', e.target.value)}
              placeholder="Anything in the way?"
              className={inputCls}
              style={inputStyle}
            />
          </div>

          {error && (
            <p className="font-mono text-[10px] text-ember-500">{error}</p>
          )}

          <button
            type="submit"
            className="font-mono text-[10px] text-stone-900 bg-ember-500 hover:bg-ember-400 transition-colors px-5 py-2 tracking-wider"
          >
            LOG ENTRY →
          </button>
        </form>
      )}

      {/* Log history */}
      {grouped.length === 0 ? (
        <div className="text-center py-16 border border-forge-800" style={{ background: '#141210' }}>
          <p className="font-mono text-xs text-ash-700">No log entries yet.</p>
          <p className="font-mono text-[10px] text-ash-700 mt-1">Log your first entry above.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([date, entries]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-3">
                <span className="font-mono text-[10px] tracking-[0.2em] text-ash-600">
                  {formatDate(date)}
                </span>
                {date === today && (
                  <span className="font-mono text-[9px] text-ember-600/70 border border-ember-700/30 px-1.5 py-0.5">
                    TODAY
                  </span>
                )}
                <div className="flex-1 h-px bg-forge-800" />
                <span className="font-mono text-[9px] text-ash-700">{entries.length}</span>
              </div>
              <div className="space-y-2 pl-2">
                {entries.map(log => (
                  <LogEntry
                    key={log.id}
                    log={log}
                    projects={projects}
                    onDelete={onDeleteLog}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
