import { useState } from 'react'
import { Pencil, Check, X, Lock, Plus, ChevronLeft, ChevronRight } from 'lucide-react'

// ────────────────────────────────────────────────────────────────
// Constants
// ────────────────────────────────────────────────────────────────
const STATUS_OPTIONS   = ['in-progress', 'not-started', 'on-hold', 'shipped']
const PRIORITY_OPTIONS = ['low', 'medium', 'high', 'critical']

const STATUS_CFG = {
  'in-progress': { dot: '#c8a46e', label: 'In Progress' },
  'not-started': { dot: '#6b6358', label: 'Not Started' },
  'on-hold':     { dot: '#ca8a04', label: 'On Hold' },
  shipped:       { dot: '#16a34a', label: 'Shipped' },
}

const PRIORITY_CFG = {
  low:      { color: '#6b6358', label: 'Low' },
  medium:   { color: '#8a8078', label: 'Medium' },
  high:     { color: '#c8a46e', label: 'High' },
  critical: { color: '#e05353', label: 'Critical' },
}

const VIEWS = [
  { id: 'grid',     label: 'Grid',     desc: 'Editable card grid' },
  { id: 'list',     label: 'List',     desc: 'Compact rows' },
  { id: 'board',    label: 'Board',    desc: 'Grouped by status' },
  { id: 'focus',    label: 'Focus',    desc: 'Spotlight — one project at a time' },
  { id: 'timeline', label: 'Timeline', desc: 'Horizontal progress bars' },
  { id: 'matrix',   label: 'Matrix',   desc: '2×2 priority grid' },
]

const inputCls   = 'w-full font-mono text-xs border border-forge-600 text-ash-300 px-2 py-1.5 focus:outline-none focus:border-ember-700'
const inputStyle = { background: '#1c1916' }

// ────────────────────────────────────────────────────────────────
// Shared micro-components
// ────────────────────────────────────────────────────────────────
function ProgressBar({ value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-0.5 bg-forge-700 overflow-hidden">
        <div className="h-full bg-ember-600/70 transition-all duration-500"
          style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }} />
      </div>
      <span className="font-mono text-[10px] text-ember-400 w-7 text-right shrink-0">{value}%</span>
    </div>
  )
}

function MiniCheckbox({ checked, onChange }) {
  return (
    <button type="button" onClick={onChange}
      className="w-3.5 h-3.5 border shrink-0 flex items-center justify-center transition-colors mt-0.5"
      style={{ borderColor: checked ? '#b8864e' : '#4d4740', background: checked ? '#b8864e' : 'transparent' }}>
      {checked && <Check size={8} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
    </button>
  )
}

function StatusDot({ status }) {
  const cfg = STATUS_CFG[status] ?? STATUS_CFG['not-started']
  return (
    <span className="font-mono text-[10px] flex items-center gap-1.5" style={{ color: cfg.dot }}>
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  )
}

// ────────────────────────────────────────────────────────────────
// 1. GRID VIEW — original editable cards
// ────────────────────────────────────────────────────────────────
function ProjectCard({ project, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draft,   setDraft]   = useState({})

  const s = STATUS_CFG[project.status]      ?? STATUS_CFG['not-started']
  const p = PRIORITY_CFG[project.priority]  ?? PRIORITY_CFG['medium']
  const milestoneDone  = project.milestones?.filter(m => m.done).length ?? 0
  const milestoneTotal = project.milestones?.length ?? 0

  function startEdit() {
    setDraft({
      status:       project.status,
      priority:     project.priority,
      currentFocus: project.currentFocus ?? '',
      progress:     project.progress,
      url:          project.url ?? '',
      nextSteps:    [...(project.nextSteps ?? [])],
      milestones:   (project.milestones ?? []).map(m => ({ ...m })),
    })
    setEditing(true)
  }
  function save() {
    onSave(project.id, {
      ...draft,
      progress:  Math.min(100, Math.max(0, parseInt(draft.progress) || 0)),
      nextSteps: draft.nextSteps.filter(s => s.trim()),
    })
    setEditing(false)
  }
  function cancel() { setEditing(false); setDraft({}) }

  const addStep    = ()     => setDraft(d => ({ ...d, nextSteps: [...d.nextSteps, ''] }))
  const editStep   = (i, v) => setDraft(d => { const ns = [...d.nextSteps]; ns[i] = v; return { ...d, nextSteps: ns } })
  const removeStep = (i)    => setDraft(d => ({ ...d, nextSteps: d.nextSteps.filter((_, x) => x !== i) }))
  const toggleMS   = (i)    => setDraft(d => ({
    ...d, milestones: d.milestones.map((m, x) => x === i ? { ...m, done: !m.done } : m),
  }))

  return (
    <div className="border border-forge-700/60 p-5 flex flex-col gap-4 transition-colors duration-200 hover:border-forge-600"
      style={{ background: '#141210' }}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <span className="text-xl leading-none shrink-0 mt-0.5">{project.emoji}</span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-serif text-base text-stone-200 leading-tight">{project.name}</h3>
              {!project.isPublic && (
                <span className="flex items-center gap-1 font-mono text-[9px] text-ash-700 border border-forge-700/60 px-1.5 py-0.5 shrink-0">
                  <Lock size={8} />PRIVATE
                </span>
              )}
            </div>
            <span className="font-mono text-[10px] text-ash-700">{project.category}</span>
          </div>
        </div>
        {!editing ? (
          <button onClick={startEdit}
            className="shrink-0 font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors flex items-center gap-1 border border-forge-700/40 hover:border-ember-700/40 px-2 py-1">
            <Pencil size={9} />EDIT
          </button>
        ) : (
          <div className="flex gap-1 shrink-0">
            <button onClick={save}   className="font-mono text-[10px] text-ember-400 hover:text-ember-300 border border-ember-700/50 hover:border-ember-600 px-2 py-1 flex items-center gap-1 transition-colors"><Check size={9} />SAVE</button>
            <button onClick={cancel} className="font-mono text-[10px] text-ash-600 hover:text-ash-400 border border-forge-700/40 px-1.5 py-1 transition-colors"><X size={9} /></button>
          </div>
        )}
      </div>

      {!editing ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-ash-700 tracking-wider">STATUS</span>
            <StatusDot status={project.status} />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] text-ash-700 tracking-wider">PRIORITY</span>
            <span className="font-mono text-[10px]" style={{ color: p.color }}>{p.label}</span>
          </div>
          {project.currentFocus && (
            <div className="flex items-start justify-between gap-3">
              <span className="font-mono text-[10px] text-ash-700 tracking-wider shrink-0">FOCUS</span>
              <span className="font-mono text-[10px] text-ash-400 text-right leading-relaxed">{project.currentFocus}</span>
            </div>
          )}
          {milestoneTotal > 0 && (
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-ash-700 tracking-wider">MILESTONES</span>
              <span className="font-mono text-[10px] text-ash-500">{milestoneDone}/{milestoneTotal} done</span>
            </div>
          )}
          {project.url && (
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] text-ash-700 tracking-wider shrink-0">URL</span>
              <a href={project.url} target="_blank" rel="noopener noreferrer"
                className="font-mono text-[10px] text-ember-500 hover:text-ember-400 truncate transition-colors">
                {project.url.replace(/^https?:\/\//, '')}
              </a>
            </div>
          )}
          <div className="pt-1"><ProgressBar value={project.progress} /></div>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">STATUS</label>
            <select value={draft.status} onChange={e => setDraft(d => ({ ...d, status: e.target.value }))} className={inputCls} style={inputStyle}>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{STATUS_CFG[s].label}</option>)}
            </select>
          </div>
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">PRIORITY</label>
            <select value={draft.priority} onChange={e => setDraft(d => ({ ...d, priority: e.target.value }))} className={inputCls} style={inputStyle}>
              {PRIORITY_OPTIONS.map(p => <option key={p} value={p}>{PRIORITY_CFG[p].label}</option>)}
            </select>
          </div>
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">CURRENT FOCUS</label>
            <input type="text" value={draft.currentFocus} onChange={e => setDraft(d => ({ ...d, currentFocus: e.target.value }))}
              placeholder="What are you working on?" className={inputCls + ' placeholder-ash-700'} style={inputStyle} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-mono text-[10px] text-ash-700 tracking-wider">PROGRESS</label>
              <span className="font-mono text-[10px] text-ember-400">{draft.progress}%</span>
            </div>
            <input type="range" min="0" max="100" value={draft.progress}
              onChange={e => setDraft(d => ({ ...d, progress: parseInt(e.target.value) }))}
              className="w-full" style={{ accentColor: '#c8a46e' }} />
          </div>
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">PROJECT URL</label>
            <input type="url" value={draft.url} onChange={e => setDraft(d => ({ ...d, url: e.target.value }))}
              placeholder="https://…" className={inputCls + ' placeholder-ash-700'} style={inputStyle} />
          </div>
          {draft.milestones?.length > 0 && (
            <div>
              <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-2">MILESTONES</label>
              <div className="space-y-2">
                {draft.milestones.map((m, i) => (
                  <div key={m.id} className="flex items-start gap-2">
                    <MiniCheckbox checked={m.done} onChange={() => toggleMS(i)} />
                    <span className={`font-mono text-[10px] leading-snug ${m.done ? 'line-through text-ash-700' : 'text-ash-400'}`}>{m.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-2">NEXT STEPS</label>
            <div className="space-y-1.5">
              {draft.nextSteps.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-ash-700 text-xs shrink-0">—</span>
                  <input type="text" value={step} onChange={e => editStep(i, e.target.value)}
                    className="flex-1 font-mono text-[10px] border border-forge-600 text-ash-300 px-2 py-1 focus:outline-none focus:border-ember-700 placeholder-ash-700"
                    style={inputStyle} placeholder="Next step…" />
                  <button type="button" onClick={() => removeStep(i)} className="text-ash-700 hover:text-ember-500 transition-colors shrink-0">
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" onClick={addStep}
              className="flex items-center gap-1 font-mono text-[10px] text-ash-700 hover:text-ash-500 transition-colors mt-2">
              <Plus size={9} />ADD STEP
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// 2. LIST VIEW — compact single-row per project
// ────────────────────────────────────────────────────────────────
function ListView({ projects }) {
  return (
    <div className="border border-forge-700/60 overflow-hidden" style={{ background: '#141210' }}>
      {/* Header */}
      <div className="hidden sm:grid items-center gap-3 px-4 py-2.5 border-b border-forge-800"
        style={{ gridTemplateColumns: '1fr 110px 70px 180px 28px' }}>
        {['PROJECT', 'STATUS', 'PRIORITY', 'PROGRESS', ''].map(h => (
          <span key={h} className="font-mono text-[9px] text-ash-700 tracking-widest">{h}</span>
        ))}
      </div>
      {projects.map(project => {
        const p = PRIORITY_CFG[project.priority] ?? PRIORITY_CFG['medium']
        return (
          <div key={project.id}
            className="group flex sm:grid items-center gap-3 px-4 py-3 border-b border-forge-800/60 last:border-b-0 hover:bg-forge-900/60 transition-colors flex-wrap sm:flex-nowrap"
            style={{ gridTemplateColumns: '1fr 110px 70px 180px 28px' }}>
            {/* Project name */}
            <div className="flex items-center gap-2.5 min-w-0 w-full sm:w-auto">
              <span className="text-lg leading-none shrink-0">{project.emoji}</span>
              <div className="min-w-0">
                <p className="font-serif text-sm text-stone-200 truncate leading-tight">{project.name}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="font-mono text-[9px] text-ash-700">{project.category}</span>
                  {!project.isPublic && (
                    <span className="font-mono text-[9px] text-ash-700 border border-forge-700/50 px-1 leading-snug">PRIVATE</span>
                  )}
                </div>
              </div>
            </div>
            {/* Status */}
            <div className="shrink-0"><StatusDot status={project.status} /></div>
            {/* Priority */}
            <span className="font-mono text-[10px] shrink-0" style={{ color: p.color }}>{p.label}</span>
            {/* Progress */}
            <div className="flex items-center gap-2 flex-1 sm:flex-none">
              <div className="flex-1 h-0.5 bg-forge-700 overflow-hidden">
                <div className="h-full bg-ember-600/70 transition-all duration-500"
                  style={{ width: `${project.progress}%` }} />
              </div>
              <span className="font-mono text-[10px] text-ember-400 w-7 text-right shrink-0">{project.progress}%</span>
            </div>
            {/* URL link */}
            <div className="shrink-0 w-7 text-center">
              {project.url ? (
                <a href={project.url} target="_blank" rel="noopener noreferrer"
                  className="font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors" title={project.url}>
                  ↗
                </a>
              ) : <span className="font-mono text-[10px] text-ash-800">—</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// 3. BOARD VIEW — grouped by status
// ────────────────────────────────────────────────────────────────
function BoardView({ projects }) {
  const statuses = ['in-progress', 'not-started', 'on-hold', 'shipped']
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statuses.map(status => {
        const cfg   = STATUS_CFG[status]
        const group = projects.filter(p => p.status === status)
        return (
          <div key={status} className="flex flex-col gap-2">
            {/* Column header */}
            <div className="flex items-center gap-2 pb-2 border-b border-forge-800">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: cfg.dot }} />
              <span className="font-mono text-[10px] tracking-[0.15em] text-ash-600 uppercase">{cfg.label}</span>
              <span className="font-mono text-[10px] text-ash-700 ml-auto">{group.length}</span>
            </div>
            {/* Cards */}
            {group.length === 0 && (
              <div className="py-6 text-center border border-dashed border-forge-800">
                <span className="font-mono text-[10px] text-ash-800">empty</span>
              </div>
            )}
            {group.map(p => (
              <div key={p.id} className="border border-forge-700/50 p-3 hover:border-forge-600 transition-colors"
                style={{ background: '#141210' }}>
                <div className="flex items-start gap-2 mb-2.5">
                  <span className="text-xl leading-none shrink-0">{p.emoji}</span>
                  <div className="min-w-0">
                    <p className="font-serif text-sm text-stone-200 leading-tight">{p.name}</p>
                    <span className="font-mono text-[9px] text-ash-700">{p.category}</span>
                  </div>
                </div>
                {p.currentFocus && (
                  <p className="font-mono text-[9px] text-ash-600 leading-relaxed mb-2 border-l border-forge-700 pl-2">
                    {p.currentFocus}
                  </p>
                )}
                <ProgressBar value={p.progress} />
              </div>
            ))}
          </div>
        )
      })}
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// 4. FOCUS VIEW — spotlight, one project at a time
// ────────────────────────────────────────────────────────────────
function RingLarge({ value }) {
  const size   = 140
  const stroke = 6
  const r      = (size - stroke * 2) / 2
  const cx     = size / 2
  const cy     = size / 2
  const circ   = 2 * Math.PI * r
  const offset = circ - (Math.min(value, 100) / 100) * circ
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2a2520" strokeWidth={stroke} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#c8a46e" strokeWidth={stroke}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
        fill="#e8c87a" fontSize="26" fontFamily="JetBrains Mono, monospace" fontWeight="500">
        {value}%
      </text>
    </svg>
  )
}

function FocusView({ projects }) {
  const [idx, setIdx] = useState(0)
  const p = projects[idx]
  if (!p) return null

  const pr   = PRIORITY_CFG[p.priority] ?? PRIORITY_CFG['medium']
  const prev = () => setIdx(i => (i - 1 + projects.length) % projects.length)
  const next = () => setIdx(i => (i + 1) % projects.length)

  return (
    <div className="max-w-3xl mx-auto">
      {/* Dot navigation */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          {projects.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className="rounded-full transition-all duration-200"
              style={{
                width: i === idx ? 20 : 7,
                height: 7,
                background: i === idx ? '#c8a46e' : '#2a2520',
              }} />
          ))}
        </div>
        <span className="font-mono text-[10px] text-ash-700">{idx + 1} / {projects.length}</span>
      </div>

      {/* Main card */}
      <div className="border border-forge-700/60 p-6 sm:p-8" style={{ background: '#141210' }}>
        {/* Header */}
        <div className="flex items-start gap-5 mb-7">
          <span className="text-6xl leading-none shrink-0">{p.emoji}</span>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-[9px] text-ash-600 border border-forge-600/50 px-2 py-0.5 uppercase">{p.category}</span>
              <StatusDot status={p.status} />
              <span className="font-mono text-[10px]" style={{ color: pr.color }}>{pr.label}</span>
              {!p.isPublic && (
                <span className="flex items-center gap-1 font-mono text-[9px] text-ash-700 border border-forge-700/50 px-1.5 py-0.5">
                  <Lock size={8} />PRIVATE
                </span>
              )}
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl text-stone-100 leading-tight mb-2">{p.name}</h2>
            <p className="font-sans text-sm text-ash-500 leading-relaxed">{p.description}</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6 sm:gap-8">
          {/* Left: focus + milestones */}
          <div className="sm:col-span-2 space-y-5">
            {p.currentFocus && (
              <div>
                <p className="font-mono text-[9px] tracking-[0.2em] text-ember-600/50 mb-2 uppercase">Current Focus</p>
                <p className="font-mono text-sm text-ash-300 border-l-2 border-ember-600/35 pl-3 leading-relaxed">{p.currentFocus}</p>
              </div>
            )}
            {p.milestones?.length > 0 && (
              <div>
                <p className="font-mono text-[9px] tracking-[0.2em] text-ember-600/50 mb-3 uppercase">Milestones</p>
                <ul className="space-y-2.5">
                  {p.milestones.map(m => (
                    <li key={m.id} className="flex items-start gap-3">
                      <div className="w-3.5 h-3.5 border shrink-0 flex items-center justify-center mt-0.5"
                        style={{ borderColor: m.done ? '#b8864e' : '#3d3730', background: m.done ? '#b8864e' : 'transparent' }}>
                        {m.done && <Check size={8} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
                      </div>
                      <span className={`font-sans text-sm leading-snug ${m.done ? 'line-through text-ash-700' : 'text-ash-400'}`}>{m.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: ring + next steps */}
          <div className="space-y-5">
            <div className="flex flex-col items-center gap-1.5">
              <RingLarge value={p.progress} />
              <span className="font-mono text-[9px] text-ash-600 tracking-widest">COMPLETE</span>
            </div>
            {p.nextSteps?.length > 0 && (
              <div>
                <p className="font-mono text-[9px] tracking-[0.2em] text-ember-600/50 mb-2 uppercase">Next Steps</p>
                <ul className="space-y-2">
                  {p.nextSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-ember-700 shrink-0 text-xs leading-snug mt-0.5">—</span>
                      <span className="font-sans text-xs text-ash-400 leading-snug">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {p.url && (
              <a href={p.url} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 font-mono text-[10px] text-ember-500 hover:text-ember-400 transition-colors border border-ember-700/30 hover:border-ember-600/50 px-3 py-2 mt-2 justify-center">
                VIEW LIVE ↗
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Prev / Next */}
      <div className="flex items-center justify-between mt-4">
        <button onClick={prev}
          className="flex items-center gap-2 font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors border border-forge-700/40 hover:border-ember-700/30 px-4 py-2">
          <ChevronLeft size={12} /> PREV
        </button>
        <button onClick={next}
          className="flex items-center gap-2 font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors border border-forge-700/40 hover:border-ember-700/30 px-4 py-2">
          NEXT <ChevronRight size={12} />
        </button>
      </div>
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// 5. TIMELINE VIEW — horizontal progress bars (roadmap-style)
// ────────────────────────────────────────────────────────────────
function TimelineView({ projects }) {
  const sorted = [...projects].sort((a, b) => b.progress - a.progress)
  return (
    <div className="space-y-1">
      {/* Tick labels */}
      <div className="flex pl-36 mb-3">
        {[0, 25, 50, 75, 100].map(tick => (
          <div key={tick} className="flex-1 last:flex-none">
            <span className="font-mono text-[9px] text-ash-800">{tick}%</span>
          </div>
        ))}
      </div>

      {sorted.map(p => {
        const cfg = STATUS_CFG[p.status] ?? STATUS_CFG['not-started']
        return (
          <div key={p.id} className="flex items-center gap-3 group">
            {/* Label */}
            <div className="w-32 shrink-0">
              <div className="flex items-center gap-1.5 justify-end">
                <span className="font-sans text-xs text-ash-400 truncate text-right">{p.name}</span>
                <span className="text-sm leading-none shrink-0">{p.emoji}</span>
              </div>
              <div className="flex items-center gap-1 justify-end mt-0.5">
                {!p.isPublic && <span className="font-mono text-[8px] text-ash-800">PRIV</span>}
                <span className="font-mono text-[8px] text-ash-700">{p.category}</span>
              </div>
            </div>

            {/* Bar track */}
            <div className="flex-1 relative h-8">
              {/* Tick lines */}
              {[25, 50, 75].map(tick => (
                <div key={tick} className="absolute top-0 bottom-0 w-px bg-forge-800/70"
                  style={{ left: `${tick}%` }} />
              ))}
              {/* Background */}
              <div className="absolute inset-0 bg-forge-900" />
              {/* Fill */}
              <div className="absolute top-0 bottom-0 left-0 flex items-center transition-all duration-700"
                style={{
                  width: `${Math.max(p.progress, 2)}%`,
                  background: p.status === 'shipped'
                    ? 'rgba(22,163,74,0.18)'
                    : `rgba(200,164,110,0.12)`,
                  borderRight: `2px solid ${cfg.dot}`,
                }}>
                {p.progress >= 12 && (
                  <span className="font-mono text-[9px] text-ash-600 pl-2 shrink-0">{p.progress}%</span>
                )}
              </div>
              {p.progress < 12 && (
                <span className="absolute right-0 top-1/2 -translate-y-1/2 font-mono text-[9px] text-ash-600 pr-1"
                  style={{ left: `${p.progress + 1}%` }}>{p.progress}%</span>
              )}
            </div>

            {/* Status dot */}
            <div className="w-3 h-3 rounded-full shrink-0" style={{ background: cfg.dot }} />
          </div>
        )
      })}
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// 6. MATRIX VIEW — 2×2 Priority × Activity quadrants
// ────────────────────────────────────────────────────────────────
function MatrixView({ projects }) {
  const isActive  = p => ['in-progress', 'on-hold'].includes(p.status)
  const isHighPri = p => ['high', 'critical'].includes(p.priority)

  const quadrants = [
    {
      label: 'DO FIRST',  tag: '🔥',
      sub: 'High priority · Active',
      filter: p => isHighPri(p) && isActive(p),
      accent: '#c8a46e', border: '#c8a46e25',
    },
    {
      label: 'PLAN NEXT', tag: '⚡',
      sub: 'High priority · Inactive',
      filter: p => isHighPri(p) && !isActive(p),
      accent: '#ca8a04', border: '#ca8a0422',
    },
    {
      label: 'KEEP GOING', tag: '→',
      sub: 'Low priority · Active',
      filter: p => !isHighPri(p) && isActive(p),
      accent: '#8a8078', border: '#8a807820',
    },
    {
      label: 'SOMEDAY',   tag: '💤',
      sub: 'Low priority · Inactive',
      filter: p => !isHighPri(p) && !isActive(p),
      accent: '#4d4740', border: '#4d474018',
    },
  ]

  return (
    <div>
      {/* Axis labels */}
      <div className="flex mb-2">
        <div className="w-24 shrink-0" />
        <div className="flex-1 grid grid-cols-2 gap-3 text-center">
          <span className="font-mono text-[9px] text-ash-700 tracking-wider">← ACTIVE</span>
          <span className="font-mono text-[9px] text-ash-700 tracking-wider">INACTIVE →</span>
        </div>
      </div>

      <div className="flex gap-3">
        {/* Priority Y-axis labels */}
        <div className="w-24 shrink-0 flex flex-col">
          <div className="flex-1 flex items-center justify-end pr-3">
            <span className="font-mono text-[9px] text-ash-700 writing-mode-vertical tracking-wider">HIGH PRI ↑</span>
          </div>
          <div className="flex-1 flex items-center justify-end pr-3">
            <span className="font-mono text-[9px] text-ash-700 tracking-wider">LOW PRI ↓</span>
          </div>
        </div>

        {/* 2×2 grid */}
        <div className="flex-1 grid grid-cols-2 gap-3">
          {quadrants.map((q, i) => {
            const group = projects.filter(q.filter)
            return (
              <div key={i} className="border p-4 min-h-32"
                style={{ background: '#141210', borderColor: q.border }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-base leading-none">{q.tag}</span>
                  <div>
                    <p className="font-mono text-[10px] tracking-wider" style={{ color: q.accent }}>{q.label}</p>
                    <p className="font-mono text-[9px] text-ash-700">{q.sub}</p>
                  </div>
                  <span className="font-mono text-[10px] text-ash-700 ml-auto">{group.length}</span>
                </div>
                <div className="space-y-1.5">
                  {group.length === 0 && (
                    <p className="font-mono text-[10px] text-ash-800">—</p>
                  )}
                  {group.map(p => (
                    <div key={p.id} className="flex items-center gap-2 py-1 border-b border-forge-800/60 last:border-0">
                      <span className="text-sm leading-none shrink-0">{p.emoji}</span>
                      <span className="font-sans text-xs text-ash-300 truncate flex-1">{p.name}</span>
                      <span className="font-mono text-[9px] text-ember-400 shrink-0">{p.progress}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// Main export
// ────────────────────────────────────────────────────────────────
export default function ProjectsView({ projects, onUpdate }) {
  const [viewMode, setViewMode] = useState('grid')

  const pub    = projects.filter(p =>  p.isPublic).length
  const priv   = projects.filter(p => !p.isPublic).length
  const active = projects.filter(p =>  p.status === 'in-progress').length

  return (
    <div>
      {/* Header + view selector */}
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="font-mono text-xs tracking-[0.25em] text-ash-500 mb-1">
            ALL PROJECTS — {projects.length}
          </h2>
          <p className="font-mono text-[10px] text-ash-700">
            {active} active · {pub} public · {priv} private
          </p>
        </div>

        {/* View mode selector */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-ash-700 shrink-0">VIEW:</span>
          <select
            value={viewMode}
            onChange={e => setViewMode(e.target.value)}
            className="font-mono text-[10px] text-ash-300 border border-forge-600 px-3 py-1.5 focus:outline-none focus:border-ember-700 cursor-pointer hover:border-forge-500 transition-colors"
            style={{ background: '#1c1916' }}
          >
            {VIEWS.map(v => (
              <option key={v.id} value={v.id}>{v.label} — {v.desc}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Render active view */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(p => <ProjectCard key={p.id} project={p} onSave={onUpdate} />)}
        </div>
      )}
      {viewMode === 'list'     && <ListView     projects={projects} />}
      {viewMode === 'board'    && <BoardView    projects={projects} />}
      {viewMode === 'focus'    && <FocusView    projects={projects} />}
      {viewMode === 'timeline' && <TimelineView projects={projects} />}
      {viewMode === 'matrix'   && <MatrixView   projects={projects} />}
    </div>
  )
}
