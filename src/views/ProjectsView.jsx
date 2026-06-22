import { useState, useRef, useEffect } from 'react'
import {
  Check, X, Plus, FolderOpen, Lock,
  ChevronDown, ChevronUp, ChevronRight, ChevronLeft, GripVertical,
  Calendar, FileText, Search, RefreshCw, MoreHorizontal,
  Github, Play, Square
} from 'lucide-react'
import ProjectWorkspace from './ProjectWorkspace'
import { useIsMobile } from '../hooks/useIsMobile'
import { useSwipeBack } from '../hooks/useSwipeBack'
import { useSwipeReveal } from '../hooks/useSwipeReveal'
import { useDragReorder } from '../hooks/useDragReorder'
import { useBridgeStatus } from '../hooks/useBridgeStatus'

// ── uid ───────────────────────────────────────────────────────────
const uid = () => `s_${Date.now()}_${Math.random().toString(36).slice(2,6)}`

// ── constants ─────────────────────────────────────────────────────
const STATUS_CFG = {
  'in-progress': { dot: '#c8a46e', label: 'In Progress' },
  'not-started': { dot: '#6b6358', label: 'Not Started' },
  'on-hold':     { dot: '#ca8a04', label: 'On Hold' },
  shipped:       { dot: '#16a34a', label: 'Shipped' },
}
const STATUS_OPTIONS = ['in-progress', 'not-started', 'on-hold', 'shipped']

const STEP_PRI = {
  critical: { color: '#e05353', bg: '#e0535318', border: '#e0535330', label: 'P1' },
  high:     { color: '#c8a46e', bg: '#c8a46e18', border: '#c8a46e30', label: 'P2' },
  medium:   { color: '#8a8078', bg: '#8a807818', border: '#8a807830', label: 'P3' },
  low:      { color: '#4d4740', bg: '#4d474018', border: '#4d474030', label: 'P4' },
  none:     { color: '#342e28', bg: 'transparent', border: 'transparent', label: '—' },
}
const STEP_PRI_ORDER = { critical: 0, high: 1, medium: 2, low: 3, none: 4 }
const STEP_PRI_OPTS  = ['critical', 'high', 'medium', 'low', 'none']

const PROJ_PRI = {
  critical: { color: '#e05353', label: 'Critical' },
  high:     { color: '#c8a46e', label: 'High' },
  medium:   { color: '#8a8078', label: 'Medium' },
  low:      { color: '#6b6358', label: 'Low' },
}
const PROJ_PRI_OPTS = ['critical', 'high', 'medium', 'low']

// ── due date helpers ──────────────────────────────────────────────
function dueStatus(d) {
  if (!d) return null
  const today    = new Date().toISOString().slice(0, 10)
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
  if (d < today)    return 'overdue'
  if (d === today)  return 'today'
  if (d === tomorrow) return 'tomorrow'
  return 'upcoming'
}
const DUE_COLOR = { overdue: '#e05353', today: '#c8a46e', tomorrow: '#ca8a04', upcoming: '#6b6358' }
function fmtDue(d) {
  if (!d) return null
  const s = dueStatus(d)
  if (s === 'today')    return 'Today'
  if (s === 'tomorrow') return 'Tomorrow'
  return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ── step normalisation (legacy string → object) ───────────────────
function norm(s) {
  if (typeof s === 'string') {
    return { id: uid(), text: s, done: false, dueDate: null, priority: 'none', notes: '', createdAt: Date.now() }
  }
  return { done: false, dueDate: null, priority: 'none', notes: '', createdAt: Date.now(), ...s, id: s.id ?? uid() }
}

// ── InlineText ────────────────────────────────────────────────────
function InlineText({ value, onSave, placeholder, cls, inputCls }) {
  const [editing, setEditing] = useState(false)
  const [draft,   setDraft]   = useState(value)
  const ref = useRef(null)

  useEffect(() => { if (editing) ref.current?.focus() }, [editing])
  useEffect(() => { if (!editing) setDraft(value) }, [value, editing])

  function commit() { onSave(draft.trim()); setEditing(false) }

  if (editing) {
    return (
      <input
        ref={ref}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === 'Enter')  commit()
          if (e.key === 'Escape') { setDraft(value); setEditing(false) }
        }}
        placeholder={placeholder}
        className={inputCls ?? 'flex-1 font-sans text-xs bg-transparent border-b border-ember-700/60 focus:outline-none text-ash-200 pb-0.5 w-full'}
      />
    )
  }
  return (
    <span onClick={() => { setDraft(value); setEditing(true) }} className={cls ?? 'cursor-text'}>
      {value || <span className="text-ash-700 italic text-[10px]">{placeholder}</span>}
    </span>
  )
}

// ── StepRow ───────────────────────────────────────────────────────
// Swipe-left reveals delete (touch-friendly). A tap-to-expand options strip
// replaces the old hover-only priority/date/notes controls, since hover
// doesn't exist on touch. Drag-to-reorder (HTML5 DnD) stays desktop-only.
function StepRow({ step, onToggle, onSave, onDelete, onUpdate, dragHandlers, canDrag }) {
  const [editing,     setEditing]     = useState(false)
  const [draft,       setDraft]       = useState(step.text)
  const [showNotes,   setShowNotes]   = useState(false)
  const [noteDraft,   setNoteDraft]   = useState(step.notes ?? '')
  const [showOptions, setShowOptions] = useState(false)
  const titleRef = useRef(null)
  const ds = dueStatus(step.dueDate)
  const swipe = useSwipeReveal({ revealDistance: 64, disabled: editing })

  useEffect(() => { if (editing) titleRef.current?.focus() }, [editing])

  function commitTitle() {
    const t = draft.trim(); if (t) onSave(t); else onDelete(); setEditing(false)
  }
  function commitNotes() { onUpdate({ notes: noteDraft.trim() }) }

  function onRowClick() {
    if (swipe.revealed) swipe.close()
  }

  const pri = STEP_PRI[step.priority] ?? STEP_PRI.none

  return (
    <div className={step.done ? 'opacity-50' : ''}>
      {/* swipe context — scoped to just the row, so the absolutely-positioned
          delete zone doesn't stretch down into the options strip below */}
      <div className="relative overflow-hidden">
        <button
          onClick={onDelete}
          className="absolute right-0 top-0 bottom-0 flex items-center justify-center"
          style={{ width: 64, background: '#9c3232' }}
          aria-label="Delete step"
        >
          <X size={15} color="#f3eee8" />
        </button>

        <div
          className="group relative flex items-start gap-1.5 py-1.5 border-b border-forge-800/40"
          style={{
            background: '#141210',
            transform: `translateX(${swipe.dragX}px)`,
            transition: swipe.isDragging ? 'none' : 'transform 0.2s ease',
            touchAction: 'pan-y',
          }}
          {...swipe.handlers}
          {...dragHandlers}
          onClick={onRowClick}
        >
        {/* Drag grip — desktop reorder only */}
        <div
          className={`shrink-0 pt-0.5 transition-opacity ${canDrag ? 'cursor-grab text-ash-700 opacity-0 group-hover:opacity-100 hidden md:block' : 'hidden'}`}
        >
          <GripVertical size={11} />
        </div>

        {/* Checkbox */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggle() }}
          className="shrink-0 flex items-center justify-center"
          style={{ width: 28, height: 28, marginLeft: -4 }}
        >
          <span
            className="w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all"
            style={{ borderColor: step.done ? '#b8864e' : '#3d3730', background: step.done ? '#b8864e' : 'transparent' }}
          >
            {step.done && <Check size={7} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
          </span>
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {editing ? (
            <input
              ref={titleRef}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onBlur={commitTitle}
              onClick={e => e.stopPropagation()}
              onKeyDown={e => {
                if (e.key === 'Enter')  commitTitle()
                if (e.key === 'Escape') { setDraft(step.text); setEditing(false) }
              }}
              className="w-full font-sans text-sm text-ash-200 bg-transparent border-b border-ember-700/60 focus:outline-none pb-0.5"
            />
          ) : (
            <span
              onClick={(e) => {
                e.stopPropagation()
                if (swipe.revealed) { swipe.close(); return }
                setDraft(step.text); setEditing(true)
              }}
              className={`font-sans text-sm leading-snug cursor-text block ${step.done ? 'line-through text-ash-600' : 'text-ash-300'}`}
            >
              {step.text}
            </span>
          )}

          {/* Meta row */}
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            {step.priority !== 'none' && (
              <span
                className="font-mono text-[8px] px-1 py-px rounded-sm"
                style={{ color: pri.color, background: pri.bg, border: `1px solid ${pri.border}` }}
              >
                {pri.label}
              </span>
            )}
            {step.dueDate && (
              <span className="font-mono text-[9px] flex items-center gap-0.5" style={{ color: DUE_COLOR[ds] }}>
                <Calendar size={8} />
                {fmtDue(step.dueDate)}
                {ds === 'overdue' && ' !!'}
              </span>
            )}
            {step.notes && !showNotes && (
              <button
                onClick={(e) => { e.stopPropagation(); setShowNotes(true) }}
                className="font-mono text-[8px] text-ash-700 hover:text-ash-500 transition-colors flex items-center gap-0.5"
              >
                <FileText size={8} />note
              </button>
            )}
          </div>

          {/* Notes */}
          {showNotes && (
            <div className="mt-1.5" onClick={e => e.stopPropagation()}>
              <textarea
                value={noteDraft}
                onChange={e => setNoteDraft(e.target.value)}
                onBlur={commitNotes}
                placeholder="Notes…"
                rows={2}
                className="w-full font-sans text-xs text-ash-400 border border-forge-700/50 px-2 py-1.5 focus:outline-none focus:border-ember-700/50 resize-none placeholder-ash-700 leading-relaxed"
                style={{ background: '#0d0b0a' }}
              />
              <button onClick={() => setShowNotes(false)} className="font-mono text-[8px] text-ash-700 hover:text-ash-500 transition-colors mt-0.5">
                hide notes
              </button>
            </div>
          )}
        </div>

        {/* More — always-visible (no hover dependency), opens options strip */}
        <button
          onClick={(e) => { e.stopPropagation(); setShowOptions(s => !s) }}
          className="shrink-0 flex items-center justify-center text-ash-700 hover:text-ash-400 transition-colors"
          style={{ width: 30, height: 30 }}
          aria-label="Step options"
        >
          <MoreHorizontal size={14} />
        </button>
        </div>
      </div>

      {/* Options strip — priority, due date, notes, delete */}
      {showOptions && (
        <div
          className="flex items-center gap-1.5 px-2 py-2 border-b border-forge-800/40 flex-wrap"
          style={{ background: '#0f0e0c' }}
        >
          {STEP_PRI_OPTS.map(p => {
            const cfg = STEP_PRI[p]
            const active = step.priority === p
            return (
              <button
                key={p}
                onClick={() => onUpdate({ priority: p })}
                className="font-mono text-[9px] px-1.5 rounded-sm border transition-colors"
                style={{
                  color: active ? cfg.color : '#5a544c',
                  borderColor: active ? cfg.border : '#2a2520',
                  background: active ? cfg.bg : 'transparent',
                  minHeight: 26,
                }}
              >
                {cfg.label}
              </button>
            )
          })}
          <label
            className="relative flex items-center gap-1 font-mono text-[9px] text-ash-600 px-1.5 border border-forge-800"
            style={{ minHeight: 26 }}
          >
            <Calendar size={10} />
            {step.dueDate ? fmtDue(step.dueDate) : 'Date'}
            <input
              type="date"
              value={step.dueDate ?? ''}
              onChange={e => onUpdate({ dueDate: e.target.value || null })}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </label>
          <button
            onClick={() => setShowNotes(s => !s)}
            className="font-mono text-[9px] text-ash-600 px-1.5 border border-forge-800 flex items-center gap-1"
            style={{ minHeight: 26 }}
          >
            <FileText size={10} />Notes
          </button>
          <button
            onClick={onDelete}
            className="ml-auto font-mono text-[9px] text-ember-600/80 hover:text-ember-500 px-1.5"
            style={{ minHeight: 26 }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  )
}

// ── ProjectDetail ─────────────────────────────────────────────────
// `onBack` is only passed on mobile (drill-down screen) — it renders a back
// button + arms the edge swipe-back gesture. `embedded` is true on desktop,
// where this sits inside a fixed-height two-pane box with its own scroll;
// on mobile it flows as a normal page so the whole screen scrolls together.
function ProjectDetail({ project, onUpdate, onOpen, onBack, embedded, bridge }) {
  const [newStep,        setNewStep]        = useState('')
  const [stepFilter,     setStepFilter]     = useState('active')
  const [sortMode,       setSortMode]       = useState('manual')
  const [showMilestones, setShowMilestones] = useState(true)
  const [dragFromId,     setDragFromId]     = useState(null)
  const [dragOverId,     setDragOverId]     = useState(null)
  const stepInputRef = useRef(null)
  const swipeBack = useSwipeBack(onBack ?? (() => {}))

  const cfg = STATUS_CFG[project.status] ?? STATUS_CFG['not-started']
  const pri = PROJ_PRI[project.priority]  ?? PROJ_PRI['medium']

  const steps = (project.nextSteps ?? []).map(norm)

  function save(newSteps) { onUpdate(project.id, { nextSteps: newSteps }) }

  function addStep(e) {
    e?.preventDefault()
    if (!newStep.trim()) return
    save([...steps, norm(newStep.trim())])
    setNewStep('')
    setTimeout(() => stepInputRef.current?.focus(), 0)
  }

  function toggleStep(id)         { save(steps.map(s => s.id === id ? { ...s, done: !s.done } : s)) }
  function updateStep(id, ch)     { save(steps.map(s => s.id === id ? { ...s, ...ch } : s)) }
  function deleteStep(id)         { save(steps.filter(s => s.id !== id)) }
  function renameStep(id, text)   { save(steps.map(s => s.id === id ? { ...s, text } : s)) }

  function toggleMilestone(i) {
    const ms = (project.milestones ?? []).map((m, x) => x === i ? { ...m, done: !m.done } : m)
    onUpdate(project.id, { milestones: ms })
  }

  // Auto-sync progress from milestones
  function syncProgress() {
    const ms = project.milestones ?? []
    if (!ms.length) return
    onUpdate(project.id, { progress: Math.round(ms.filter(m => m.done).length / ms.length * 100) })
  }

  // Drag-to-reorder (by ID, works with filters)
  function dragHandlersFor(id) {
    if (sortMode !== 'manual') return {}
    return {
      draggable: true,
      onDragStart: () => setDragFromId(id),
      onDragOver:  (e) => { e.preventDefault(); setDragOverId(id) },
      onDrop:      (e) => {
        e.preventDefault()
        if (!dragFromId || dragFromId === id) return
        const arr = [...steps]
        const fi  = arr.findIndex(s => s.id === dragFromId)
        const ti  = arr.findIndex(s => s.id === id)
        const [moved] = arr.splice(fi, 1)
        arr.splice(ti, 0, moved)
        save(arr)
        setDragFromId(null); setDragOverId(null)
      },
      onDragEnd: () => { setDragFromId(null); setDragOverId(null) },
    }
  }

  // Filter + sort
  let visible = steps
  if (stepFilter === 'active') visible = steps.filter(s => !s.done)
  if (stepFilter === 'done')   visible = steps.filter(s =>  s.done)
  if (sortMode === 'priority') visible = [...visible].sort((a, b) => (STEP_PRI_ORDER[a.priority] ?? 4) - (STEP_PRI_ORDER[b.priority] ?? 4))
  if (sortMode === 'due')      visible = [...visible].sort((a, b) => {
    if (!a.dueDate && !b.dueDate) return 0
    if (!a.dueDate) return 1
    if (!b.dueDate) return -1
    return a.dueDate.localeCompare(b.dueDate)
  })

  const activeCount   = steps.filter(s => !s.done).length
  const doneCount     = steps.filter(s =>  s.done).length
  const overdueCount  = steps.filter(s => !s.done && dueStatus(s.dueDate) === 'overdue').length
  const ms            = project.milestones ?? []
  const msDone        = ms.filter(m => m.done).length
  const msPct         = ms.length ? Math.round(msDone / ms.length * 100) : null

  // Keyboard shortcut N → focus step input (desktop)
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !e.altKey &&
          !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault()
        stepInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const header = (
    <div
      className="px-4 pt-3 pb-3 border-b border-forge-800 shrink-0"
      {...(onBack ? swipeBack : {})}
    >
      <div className="flex items-start gap-2">
        {onBack && (
          <button
            onClick={onBack}
            className="shrink-0 flex items-center justify-center text-ash-400 -ml-1.5"
            style={{ width: 36, height: 36 }}
            aria-label="Back to projects"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <span className="text-2xl leading-none shrink-0 mt-0.5">{project.emoji}</span>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h2 className="font-serif text-base text-stone-100 leading-tight">{project.name}</h2>
            {!project.isPublic && (
              <span className="flex items-center gap-0.5 font-mono text-[8px] text-ash-700 border border-forge-700/50 px-1 py-0.5 shrink-0">
                <Lock size={7} />PRIVATE
              </span>
            )}
            {overdueCount > 0 && (
              <span className="font-mono text-[8px] px-1.5 py-0.5 rounded-sm shrink-0"
                style={{ color: '#e05353', background: '#e0535318', border: '1px solid #e0535330' }}>
                {overdueCount} overdue
              </span>
            )}
          </div>

          {/* Inline status + priority selectors */}
          <div className="flex items-center gap-1 mt-0.5 flex-wrap">
            <select value={project.status} onChange={e => onUpdate(project.id, { status: e.target.value })}
              className="font-mono text-[9px] bg-transparent border-0 focus:outline-none cursor-pointer"
              style={{ color: cfg.dot }}>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s} style={{ background: '#141210', color: STATUS_CFG[s].dot }}>
                  ● {STATUS_CFG[s].label}
                </option>
              ))}
            </select>
            <span className="text-ash-800 font-mono text-[9px]">·</span>
            <select value={project.priority ?? 'medium'} onChange={e => onUpdate(project.id, { priority: e.target.value })}
              className="font-mono text-[9px] bg-transparent border-0 focus:outline-none cursor-pointer"
              style={{ color: pri.color }}>
              {PROJ_PRI_OPTS.map(p => (
                <option key={p} value={p} style={{ background: '#141210', color: PROJ_PRI[p].color }}>
                  {PROJ_PRI[p].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button onClick={() => onOpen(project.id)}
          className="flex items-center gap-1 font-mono text-[9px] text-ash-600 hover:text-ember-400 transition-colors border border-forge-700/40 hover:border-ember-700/40 px-2 py-1.5 shrink-0">
          <FolderOpen size={9} /><span className="hidden sm:inline">WORKSPACE</span>
        </button>
      </div>

      {/* Project actions — GitHub / launch / open folder, only when wired up */}
      {(project.repoUrl || project.localPath) && (
        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1 font-mono text-[9px] text-ash-600 hover:text-ash-400 transition-colors border border-forge-800 hover:border-forge-600 px-2 py-1">
              <Github size={10} />GITHUB
            </a>
          )}
          {project.localPath && bridge && (() => {
            const running = bridge.status[project.id]?.running
            const port = bridge.status[project.id]?.port
            return (
              <>
                <button
                  onClick={() => running
                    ? bridge.stop(project.id)
                    : bridge.launch(project.id, project.localPath, project.devCommand, project.devPort)}
                  disabled={!bridge.online}
                  className="flex items-center gap-1 font-mono text-[9px] transition-colors border px-2 py-1 disabled:opacity-40"
                  style={running
                    ? { color: '#e05353', borderColor: '#e0535340' }
                    : { color: '#3fae5c', borderColor: '#3fae5c40' }}
                >
                  {running ? <><Square size={9} />STOP · :{port}</> : <><Play size={9} />LAUNCH</>}
                </button>
                <button
                  onClick={() => bridge.openFolder(project.localPath)}
                  disabled={!bridge.online}
                  className="flex items-center gap-1 font-mono text-[9px] text-ash-600 hover:text-ash-400 transition-colors border border-forge-800 hover:border-forge-600 px-2 py-1 disabled:opacity-40"
                >
                  <FolderOpen size={10} />FOLDER
                </button>
                {running && (
                  <a href={`http://localhost:${port}`} target="_blank" rel="noopener noreferrer"
                    className="font-mono text-[9px] text-ember-500 hover:text-ember-400 transition-colors px-1">
                    OPEN ↗
                  </a>
                )}
                {!bridge.online && (
                  <span className="font-mono text-[8px] text-ash-700">bridge offline — run `npm run bridge`</span>
                )}
              </>
            )
          })()}
        </div>
      )}

      {/* Focus + progress */}
      <div className="mt-2.5 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-ash-700 w-10 shrink-0">FOCUS</span>
          <InlineText
            value={project.currentFocus ?? ''}
            onSave={val => onUpdate(project.id, { currentFocus: val })}
            placeholder="What are you working on?"
            cls="font-sans text-xs text-ash-400 cursor-text hover:text-ash-300 transition-colors flex-1 truncate"
            inputCls="flex-1 font-sans text-xs bg-transparent border-b border-ember-700/60 focus:outline-none text-ash-200 pb-0.5 w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[9px] text-ash-700 w-10 shrink-0">{project.progress}%</span>
          <input type="range" min="0" max="100" value={project.progress}
            onChange={e => onUpdate(project.id, { progress: parseInt(e.target.value) })}
            className="flex-1 h-1" style={{ accentColor: '#c8a46e' }} />
          {msPct !== null && msPct !== project.progress && (
            <button onClick={syncProgress}
              className="flex items-center gap-0.5 font-mono text-[8px] text-ash-700 hover:text-ember-400 transition-colors shrink-0 border border-forge-800 hover:border-ember-700/30 px-1.5 py-0.5"
              title={`Sync to milestone completion (${msPct}%)`}>
              <RefreshCw size={8} />{msPct}%
            </button>
          )}
        </div>
      </div>
    </div>
  )

  const body = (
    <>
      {/* Milestones */}
      {ms.length > 0 && (
        <div>
          <button onClick={() => setShowMilestones(s => !s)}
            className="flex items-center gap-1.5 mb-1.5 w-full text-left group/ms">
            {showMilestones
              ? <ChevronDown size={10} className="text-ash-700" />
              : <ChevronUp   size={10} className="text-ash-700" />}
            <span className="font-mono text-[9px] tracking-wider text-ash-600">MILESTONES</span>
            <span className="font-mono text-[9px] text-ash-700">{msDone}/{ms.length}</span>
            <div className="flex-1 h-px bg-forge-800 mx-1 overflow-hidden">
              <div className="h-full bg-ember-600/50 transition-all" style={{ width: `${msPct ?? 0}%` }} />
            </div>
          </button>

          {showMilestones && (
            <div className="pl-1 space-y-0">
              {ms.map((m, i) => (
                <div key={m.id} className="flex items-start gap-2 py-1">
                  <button onClick={() => toggleMilestone(i)}
                    className="w-3 h-3 rounded-full border shrink-0 flex items-center justify-center transition-colors mt-0.5"
                    style={{ borderColor: m.done ? '#b8864e' : '#3d3730', background: m.done ? '#b8864e' : 'transparent' }}>
                    {m.done && <Check size={7} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
                  </button>
                  <span className={`font-sans text-xs leading-snug ${m.done ? 'line-through text-ash-700' : 'text-ash-300'}`}>
                    {m.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Steps */}
      <div>
        {/* Steps toolbar */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="font-mono text-[9px] tracking-wider text-ash-600">STEPS</span>
          <span className="font-mono text-[9px] text-ash-700">{activeCount} open{doneCount > 0 ? ` · ${doneCount} done` : ''}</span>

          <div className="ml-auto flex items-center gap-1.5">
            <div className="flex border border-forge-700/60 overflow-hidden">
              {[['active','Active'],['all','All'],['done','Done']].map(([v, lbl]) => (
                <button key={v} onClick={() => setStepFilter(v)}
                  className="font-mono text-[8px] px-2 py-0.5 transition-colors"
                  style={{ background: stepFilter === v ? '#c8a46e15' : 'transparent', color: stepFilter === v ? '#c8a46e' : '#4d4740' }}>
                  {lbl}
                </button>
              ))}
            </div>

            <select value={sortMode} onChange={e => setSortMode(e.target.value)}
              className="font-mono text-[8px] text-ash-600 border border-forge-700/60 px-1.5 py-0.5 focus:outline-none cursor-pointer"
              style={{ background: '#141210' }}>
              <option value="manual">Manual</option>
              <option value="priority">Priority</option>
              <option value="due">Due date</option>
            </select>
          </div>
        </div>

        {/* Step list */}
        {visible.length === 0 && (
          <p className="font-mono text-[9px] text-ash-800 py-2">
            {stepFilter === 'done' ? 'No completed steps.' : 'No steps — add one below.'}
          </p>
        )}

        <div>
          {visible.map((step) => (
            <div key={step.id}
              style={{
                opacity:      dragOverId === step.id && dragFromId !== step.id ? 0.5 : 1,
                borderTop:    dragOverId === step.id && dragFromId !== step.id ? '2px solid #c8a46e50' : undefined,
              }}>
              <StepRow
                step={step}
                canDrag={sortMode === 'manual'}
                onToggle={()         => toggleStep(step.id)}
                onSave={text         => renameStep(step.id, text)}
                onDelete={()         => deleteStep(step.id)}
                onUpdate={ch         => updateStep(step.id, ch)}
                dragHandlers={dragHandlersFor(step.id)}
              />
            </div>
          ))}
        </div>

        {/* Add step input */}
        <form onSubmit={addStep} className="flex items-center gap-2 py-2 mt-1 border-t border-forge-800/60">
          <Plus size={12} className="text-ember-600/50 shrink-0" />
          <input
            ref={stepInputRef}
            value={newStep}
            onChange={e => setNewStep(e.target.value)}
            placeholder="Add a step…"
            className="flex-1 font-sans text-sm text-ash-300 bg-transparent focus:outline-none placeholder-ash-700"
            style={{ minHeight: 36 }}
          />
          {newStep.trim() && (
            <button type="submit" className="font-mono text-[9px] text-ember-400 hover:text-ember-300 transition-colors shrink-0">ADD</button>
          )}
        </form>
      </div>
    </>
  )

  if (embedded) {
    return (
      <div className="flex-1 flex flex-col overflow-hidden">
        {header}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">{body}</div>
      </div>
    )
  }
  return (
    <div className="flex flex-col min-h-full">
      {header}
      <div className="px-4 py-3 space-y-4">{body}</div>
    </div>
  )
}

// ── Project row — shared by sidebar (desktop) and list screen (mobile) ──
function ProjectRow({ project, selected, onClick, chevron, dragHandle }) {
  const cfg      = STATUS_CFG[project.status] ?? STATUS_CFG['not-started']
  const steps    = (project.nextSteps ?? []).map(norm)
  const active   = steps.filter(s => !s.done).length
  const overdue  = steps.filter(s => !s.done && dueStatus(s.dueDate) === 'overdue').length
  const isDragged = dragHandle?.draggedId === project.id
  const isOver     = dragHandle && dragHandle.overId === project.id && dragHandle.draggedId !== project.id
  const rowHeight  = chevron ? 56 : 44

  return (
    <div
      data-reorder-id={project.id}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onClick() }}
      className="w-full flex items-center gap-1.5 pr-3 text-left transition-colors border-b border-forge-800/40 last:border-0 cursor-pointer"
      style={{
        background: selected ? 'rgba(200,164,110,0.07)' : 'transparent',
        minHeight: rowHeight,
        opacity: isDragged ? 0.4 : 1,
        borderTop: isOver ? '2px solid #c8a46e80' : undefined,
      }}
    >
      {dragHandle && (
        <div
          onPointerDown={(e) => dragHandle.onHandlePointerDown(project.id, e)}
          onClick={e => e.stopPropagation()}
          className="shrink-0 flex items-center justify-center text-ash-700 hover:text-ash-500 transition-colors"
          style={{ width: 26, height: rowHeight, touchAction: 'none', cursor: 'grab' }}
          aria-label="Drag to reorder"
        >
          <GripVertical size={chevron ? 15 : 11} />
        </div>
      )}
      <span className={chevron ? 'text-xl leading-none shrink-0' : 'text-sm leading-none shrink-0'}>{project.emoji}</span>
      <div className="flex-1 min-w-0">
        <p className={`leading-tight truncate ${chevron ? 'font-sans text-[15px]' : 'font-sans text-xs'} ${selected ? 'text-stone-100' : 'text-ash-400'}`}>
          {project.name}
        </p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cfg.dot }} />
          <span className="font-mono text-[9px] text-ash-700">{project.progress}%</span>
          {overdue > 0 && (
            <span className="font-mono text-[9px]" style={{ color: '#e05353' }}>⚠{overdue}</span>
          )}
        </div>
      </div>
      {active > 0 && (
        <span className="font-mono text-[9px] text-ash-700 shrink-0 bg-forge-800 px-1.5 py-0.5 rounded">{active}</span>
      )}
      {chevron && <ChevronRight size={15} className="text-ash-700 shrink-0" />}
    </div>
  )
}

// ── List panel — search + project rows, shared between layouts ────
const SORT_PRESETS = [
  { id: 'manual',       label: 'Manual' },
  { id: 'progress',     label: 'Progress' },
  { id: 'status',       label: 'Status' },
  { id: 'alphabetical', label: 'A–Z' },
]
const STATUS_SORT_ORDER = { 'in-progress': 0, 'on-hold': 1, 'not-started': 2, shipped: 3 }

function applySortPreset(preset, projects, onReorder) {
  if (preset === 'manual' || !onReorder) return
  const sorted = [...projects].sort((a, b) => {
    if (preset === 'progress')     return b.progress - a.progress
    if (preset === 'status')       return (STATUS_SORT_ORDER[a.status] ?? 9) - (STATUS_SORT_ORDER[b.status] ?? 9)
    if (preset === 'alphabetical') return a.name.localeCompare(b.name)
    return 0
  })
  onReorder(sorted.map(p => p.id))
}

function ProjectListPanel({ projects, filtered, search, setSearch, searchRef, selectedId, onSelect, chevron, dragHandle, onReorder }) {
  return (
    <>
      <div className="px-3 py-2 border-b border-forge-800 shrink-0 space-y-1.5">
        <div className="flex items-center gap-1.5">
          <Search size={chevron ? 13 : 10} className="text-ash-700 shrink-0" />
          <input
            ref={searchRef}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={chevron ? 'Search projects…' : 'Filter… (/)'}
            className={`flex-1 bg-transparent focus:outline-none placeholder-ash-700 min-w-0 text-ash-300 ${chevron ? 'font-sans text-[15px]' : 'font-mono text-[9px]'}`}
            style={chevron ? { minHeight: 36 } : undefined}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-ash-700 hover:text-ash-500 transition-colors shrink-0">
              <X size={chevron ? 13 : 9} />
            </button>
          )}
        </div>
        {onReorder && (
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[8px] text-ash-700 shrink-0">SORT</span>
            <select
              onChange={e => applySortPreset(e.target.value, projects, onReorder)}
              defaultValue="manual"
              className="font-mono text-[9px] text-ash-500 bg-transparent border border-forge-800 px-1.5 py-0.5 focus:outline-none cursor-pointer"
              style={{ background: '#141210' }}
            >
              {SORT_PRESETS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </div>
        )}
      </div>

      <div
        ref={dragHandle?.containerRef}
        {...(dragHandle?.containerHandlers ?? {})}
        className="flex-1 overflow-y-auto"
      >
        {filtered.length === 0
          ? <p className="font-mono text-[9px] text-ash-800 px-3 py-3">No matches</p>
          : filtered.map(p => (
            <ProjectRow
              key={p.id}
              project={p}
              selected={selectedId === p.id}
              onClick={() => onSelect(p.id)}
              chevron={chevron}
              dragHandle={dragHandle}
            />
          ))}
      </div>

      {!chevron && (
        <div className="px-3 py-1.5 border-t border-forge-800 shrink-0">
          <span className="font-mono text-[8px] text-ash-800">{projects.length} projects · ↑↓ nav · N add step</span>
        </div>
      )}
    </>
  )
}

// ── Main export ───────────────────────────────────────────────────
export default function ProjectsView({ projects, onUpdate, onReorder, jumpToId }) {
  const isMobile = useIsMobile(768)
  const bridge = useBridgeStatus()
  const dragReorder = useDragReorder(projects, onReorder ?? (() => {}))
  const firstId = projects[0]?.id ?? null
  const [selectedId, setSelectedId] = useState(jumpToId ?? firstId)
  const [mobileScreen, setMobileScreen] = useState('list') // 'list' | 'detail'
  const [workspaceId, setWorkspaceId] = useState(null)
  const [search, setSearch] = useState('')
  const searchRef = useRef(null)

  // Cmd+K quick-jump pushes straight into the detail screen on mobile
  useEffect(() => {
    if (jumpToId) {
      setSelectedId(jumpToId)
      if (isMobile) setMobileScreen('detail')
    }
  }, [jumpToId, isMobile])

  // Desktop-only: / = focus search, ↑↓ = navigate list
  useEffect(() => {
    if (isMobile) return
    function onKey(e) {
      const active = document.activeElement
      const inInput = ['INPUT','TEXTAREA','SELECT'].includes(active?.tagName)
      if (e.key === '/' && !inInput) {
        e.preventDefault(); searchRef.current?.focus(); return
      }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !inInput) {
        const filtered = projects.filter(p =>
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase())
        )
        const idx = filtered.findIndex(p => p.id === selectedId)
        if (e.key === 'ArrowDown' && idx < filtered.length - 1) setSelectedId(filtered[idx + 1].id)
        if (e.key === 'ArrowUp'   && idx > 0)                   setSelectedId(filtered[idx - 1].id)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [projects, selectedId, search, isMobile])

  // Workspace overlay (full-bleed on both layouts)
  const workspaceProject = workspaceId ? projects.find(p => p.id === workspaceId) : null
  if (workspaceProject) {
    return <ProjectWorkspace project={workspaceProject} onUpdate={onUpdate} onBack={() => setWorkspaceId(null)} />
  }

  const filtered = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  )
  const selected = projects.find(p => p.id === selectedId) ?? projects[0]

  function selectProject(id) {
    setSelectedId(id)
    if (isMobile) setMobileScreen('detail')
  }

  // ── Mobile: single screen at a time, sliding between list ↔ detail ──
  if (isMobile) {
    return (
      <div style={{ overflowX: 'hidden' }}>
        <div
          className="flex"
          style={{
            width: '200%',
            transform: mobileScreen === 'list' ? 'translateX(0%)' : 'translateX(-50%)',
            transition: 'transform 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          {/* List screen */}
          <div style={{ width: '50%' }} className="flex flex-col">
            <div className="flex items-center justify-between px-1 mb-2">
              <h2 className="font-mono text-[11px] tracking-[0.25em] text-ash-500">PROJECTS</h2>
              <span className="font-mono text-[10px] text-ash-700">{projects.length}</span>
            </div>
            <div className="border border-forge-700/60 rounded-lg overflow-hidden flex flex-col" style={{ background: '#141210' }}>
              <ProjectListPanel
                projects={projects}
                filtered={filtered}
                search={search}
                setSearch={setSearch}
                searchRef={searchRef}
                selectedId={selected?.id}
                onSelect={selectProject}
                chevron
                dragHandle={dragReorder}
                onReorder={onReorder}
              />
            </div>
          </div>

          {/* Detail screen */}
          <div style={{ width: '50%' }} className="border border-forge-700/60 rounded-lg overflow-hidden" >
            {selected && (
              <ProjectDetail
                key={selected.id}
                project={selected}
                onUpdate={onUpdate}
                onOpen={setWorkspaceId}
                onBack={() => setMobileScreen('list')}
                embedded={false}
                bridge={bridge}
              />
            )}
          </div>
        </div>
      </div>
    )
  }

  // ── Tablet / desktop: two-pane split, both visible at once ──────────
  return (
    <div className="flex border border-forge-700/60 overflow-hidden"
      style={{ background: '#141210', height: 'calc(100vh - 88px)' }}>

      <div className="flex flex-col border-r border-forge-800 shrink-0" style={{ width: 212 }}>
        <ProjectListPanel
          projects={projects}
          filtered={filtered}
          search={search}
          setSearch={setSearch}
          searchRef={searchRef}
          selectedId={selected?.id}
          onSelect={selectProject}
          dragHandle={dragReorder}
          onReorder={onReorder}
        />
      </div>

      {selected
        ? <ProjectDetail key={selected.id} project={selected} onUpdate={onUpdate} onOpen={setWorkspaceId} embedded bridge={bridge} />
        : <div className="flex-1 flex items-center justify-center">
            <p className="font-mono text-[10px] text-ash-700">Select a project</p>
          </div>
      }
    </div>
  )
}
