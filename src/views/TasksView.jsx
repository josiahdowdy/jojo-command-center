import { useState, useRef, useEffect } from 'react'
import { Check, Plus, Trash2, ChevronDown, CalendarDays } from 'lucide-react'
import { useSwipeReveal } from '../hooks/useSwipeReveal'

const COLLAPSE_KEY = 'jojo_task_sections_collapsed'

function loadCollapsed() {
  try {
    const raw = localStorage.getItem(COLLAPSE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return {}
}
function saveCollapsed(state) {
  try { localStorage.setItem(COLLAPSE_KEY, JSON.stringify(state)) } catch {}
}

// Sections collapse by default once empty (decluttering); Inbox stays open; Completed stays shut.
function defaultCollapsed(sectionId, count) {
  if (sectionId === 'inbox')     return false
  if (sectionId === 'completed') return true
  return count === 0
}

// ── due date helpers ──────────────────────────────────────────────
function dueInfo(dateStr) {
  if (!dateStr) return null
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const due = new Date(dateStr + 'T00:00:00')
  const diff = Math.round((due - today) / 86_400_000)
  if (diff < 0)  return { label: 'Overdue',  color: '#e05353' }
  if (diff === 0) return { label: 'Today',    color: '#e8a33d' }
  if (diff === 1) return { label: 'Tomorrow', color: '#a89f96' }
  if (diff <= 6) return { label: due.toLocaleDateString('en-US', { weekday: 'short' }), color: '#6b6358' }
  return { label: due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), color: '#6b6358' }
}

// ── CollapsibleContent — measured height transition ───────────────
function CollapsibleContent({ collapsed, children }) {
  const innerRef = useRef(null)
  const [maxHeight, setMaxHeight] = useState(collapsed ? 0 : 'none')

  useEffect(() => {
    const el = innerRef.current
    if (!el) return
    if (collapsed) {
      setMaxHeight(el.scrollHeight)
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setMaxHeight(0)))
      return () => cancelAnimationFrame(raf)
    } else {
      setMaxHeight(el.scrollHeight)
      const t = setTimeout(() => setMaxHeight('none'), 300)
      return () => clearTimeout(t)
    }
  }, [collapsed])

  return (
    <div style={{ maxHeight, overflow: 'hidden', transition: 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
      <div ref={innerRef}>{children}</div>
    </div>
  )
}

// ── TaskRow — slim, swipeable, animated checkbox ──────────────────
function TaskRow({ todo, projectEmoji, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing]   = useState(false)
  const [draft, setDraft]       = useState(todo.title)
  const [checkedUI, setCheckedUI] = useState(todo.done)
  const [animating, setAnimating] = useState(false)
  const titleRef = useRef(null)
  const swipe = useSwipeReveal({ disabled: editing })

  useEffect(() => { setCheckedUI(todo.done) }, [todo.done])
  useEffect(() => { if (editing) titleRef.current?.focus() }, [editing])

  function handleToggle() {
    if (animating) return
    if (!todo.done) {
      setCheckedUI(true)
      setAnimating(true)
      setTimeout(() => { onToggle(todo.id); setAnimating(false) }, 480)
    } else {
      setCheckedUI(false)
      onToggle(todo.id)
    }
  }

  function saveTitle() {
    const t = draft.trim()
    if (t) onUpdate(todo.id, { title: t })
    else setDraft(todo.title)
    setEditing(false)
  }

  function onRowClick() {
    if (swipe.revealed) { swipe.close(); return }
  }
  function onTextClick(e) {
    e.stopPropagation()
    if (swipe.revealed) { swipe.close(); return }
    if (!todo.done) setEditing(true)
  }

  const di = dueInfo(todo.dueDate)

  return (
    <div className="relative overflow-hidden">
      {/* delete zone */}
      <button
        onClick={() => onDelete(todo.id)}
        className="absolute right-0 top-0 bottom-0 flex items-center justify-center"
        style={{ width: 72, background: '#9c3232' }}
        aria-label="Delete task"
      >
        <Trash2 size={15} color="#f3eee8" />
      </button>

      {/* draggable row */}
      <div
        {...swipe.handlers}
        onClick={onRowClick}
        className="relative flex items-center gap-2.5 pl-3 pr-2"
        style={{
          minHeight: 44,
          background: '#141210',
          transform: `translateX(${swipe.dragX}px)`,
          transition: swipe.isDragging ? 'none' : 'transform 0.2s ease',
          touchAction: 'pan-y',
        }}
      >
        {/* checkbox — 40x44 tap target around a 20px circle */}
        <button
          onClick={(e) => { e.stopPropagation(); handleToggle() }}
          className="shrink-0 flex items-center justify-center"
          style={{ width: 34, height: 44, marginLeft: -8 }}
          role="checkbox"
          aria-checked={checkedUI}
          aria-label="Toggle complete"
        >
          <span
            className="rounded-full border flex items-center justify-center"
            style={{
              width: 20, height: 20,
              borderColor: checkedUI ? '#b8864e' : '#3d3730',
              background: checkedUI ? '#b8864e' : 'transparent',
              transition: 'background 0.2s ease, border-color 0.2s ease, transform 0.25s cubic-bezier(0.34,1.56,0.64,1)',
              transform: animating ? 'scale(1.18)' : 'scale(1)',
            }}
          >
            {checkedUI && <Check size={11} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
          </span>
        </button>

        {/* title */}
        <div className="flex-1 min-w-0" onClick={onTextClick}>
          {editing ? (
            <input
              ref={titleRef}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onBlur={saveTitle}
              onClick={e => e.stopPropagation()}
              onKeyDown={e => {
                if (e.key === 'Enter')  saveTitle()
                if (e.key === 'Escape') { setDraft(todo.title); setEditing(false) }
              }}
              className="w-full font-sans text-[14px] text-ash-100 bg-transparent border-b border-ember-700 focus:outline-none"
            />
          ) : (
            <span
              className="font-sans text-[14px] leading-snug block truncate transition-colors duration-300"
              style={{ color: checkedUI ? '#4d4740' : '#cdc5bc', textDecoration: checkedUI ? 'line-through' : 'none' }}
            >
              {projectEmoji && <span className="mr-1.5 opacity-70">{projectEmoji}</span>}
              {todo.title}
            </span>
          )}
        </div>

        {/* due date — colored label if set, faint icon affordance if not */}
        {!todo.done && (
          <label
            className="relative shrink-0 flex items-center justify-center"
            style={{ minWidth: 30, height: 44 }}
            onClick={e => e.stopPropagation()}
          >
            {di
              ? <span className="font-mono text-[10px] px-0.5 whitespace-nowrap" style={{ color: di.color }}>{di.label}</span>
              : <CalendarDays size={13} style={{ color: '#2a2520' }} />}
            <input
              type="date"
              value={todo.dueDate || ''}
              onChange={e => onUpdate(todo.id, { dueDate: e.target.value || null })}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </label>
        )}
        {todo.done && di && (
          <span className="font-mono text-[10px] px-0.5 shrink-0" style={{ color: '#342e28' }}>{di.label}</span>
        )}
      </div>
    </div>
  )
}

// ── QuickAddInput — pinned at bottom of a section ─────────────────
function QuickAddInput({ onAdd }) {
  const [value, setValue] = useState('')
  const inputRef = useRef(null)

  function submit(e) {
    e?.preventDefault()
    if (!value.trim()) return
    onAdd(value.trim())
    setValue('')
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2.5 pl-3 pr-4" style={{ minHeight: 44 }}>
      <div
        className="rounded-full border border-dashed shrink-0 flex items-center justify-center"
        style={{ width: 20, height: 20, borderColor: '#2a2520', marginLeft: -8 }}
      >
        <Plus size={11} style={{ color: '#9a6e38' }} />
      </div>
      <input
        ref={inputRef}
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="New task…"
        className="flex-1 font-sans text-[14px] bg-transparent focus:outline-none placeholder-ash-700 text-ash-200 min-w-0"
        style={{ height: 44 }}
      />
    </form>
  )
}

// ── TaskSection — collapsible header + rows + quick add ───────────
function TaskSection({ section, todos, collapsed, onToggleCollapse, onToggle, onUpdate, onDelete, onAdd }) {
  return (
    <div className="border-b border-forge-800/60 last:border-b-0">
      <button
        onClick={onToggleCollapse}
        className="w-full flex items-center gap-2 pl-3 pr-4 text-left"
        style={{ minHeight: 44, background: '#0f0e0c' }}
      >
        <ChevronDown
          size={13}
          style={{ color: '#9a6e38', transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease' }}
        />
        {section.emoji && <span className="text-[13px] leading-none">{section.emoji}</span>}
        <span className="font-sans text-[13px] font-semibold text-ash-300 flex-1 truncate">{section.title}</span>
        {todos.length > 0 && (
          <span className="font-mono text-[10px] text-ash-600 bg-forge-800 px-2 py-0.5 rounded-full shrink-0">
            {todos.length}
          </span>
        )}
      </button>

      <CollapsibleContent collapsed={collapsed}>
        {todos.map(todo => (
          <TaskRow key={todo.id} todo={todo} onToggle={onToggle} onUpdate={onUpdate} onDelete={onDelete} />
        ))}
        <QuickAddInput onAdd={onAdd} />
      </CollapsibleContent>
    </div>
  )
}

// ── CompletedSection — global, collapsed by default ────────────────
function CompletedSection({ todos, collapsed, onToggleCollapse, onToggle, onDelete, onClearDone }) {
  if (todos.length === 0) return null
  return (
    <div className="border-b border-forge-800/60 last:border-b-0">
      <button
        onClick={onToggleCollapse}
        className="w-full flex items-center gap-2 pl-3 pr-4 text-left"
        style={{ minHeight: 44, background: '#0f0e0c' }}
      >
        <ChevronDown
          size={13}
          style={{ color: '#4d4740', transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.25s ease' }}
        />
        <span className="font-mono text-[11px] tracking-[0.15em] text-ash-700 flex-1">COMPLETED</span>
        <span className="font-mono text-[10px] text-ash-800 bg-forge-900 px-2 py-0.5 rounded-full shrink-0">{todos.length}</span>
      </button>

      <CollapsibleContent collapsed={collapsed}>
        {todos.map(todo => (
          <TaskRow
            key={todo.id}
            todo={todo}
            projectEmoji={todo.projectEmoji}
            onToggle={onToggle}
            onUpdate={() => {}}
            onDelete={onDelete}
          />
        ))}
        <div className="px-4 py-2 flex justify-end" style={{ minHeight: 40 }}>
          <button
            onClick={onClearDone}
            className="font-mono text-[10px] text-ash-700 hover:text-ember-400 transition-colors"
          >
            Clear all
          </button>
        </div>
      </CollapsibleContent>
    </div>
  )
}

// ── Main ───────────────────────────────────────────────────────────
export default function TasksView({ projects, todos, onAdd, onToggle, onUpdate, onDelete, onClearDone }) {
  const [collapsedMap, setCollapsedMap] = useState(loadCollapsed)

  function setSectionCollapsed(sectionId, value) {
    setCollapsedMap(prev => {
      const next = { ...prev, [sectionId]: value }
      saveCollapsed(next)
      return next
    })
  }

  const activeTodos = todos.filter(t => !t.done)
  const doneTodos = [...todos.filter(t => t.done)]
    .sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0))
    .map(t => ({ ...t, projectEmoji: projects.find(p => p.id === t.projectId)?.emoji }))

  const sections = [
    { id: 'inbox', title: 'Inbox', emoji: null },
    ...projects.map(p => ({ id: p.id, title: p.name, emoji: p.emoji })),
  ]

  const completedCollapsed = collapsedMap.completed ?? defaultCollapsed('completed', doneTodos.length)

  return (
    <div className="max-w-md">
      {/* Header */}
      <div className="flex items-center justify-between px-1 mb-3">
        <h2 className="font-mono text-[11px] tracking-[0.25em] text-ash-500">TASKS</h2>
        <span className="font-mono text-[10px] text-ash-700">{activeTodos.length} open</span>
      </div>

      <div className="border border-forge-800 overflow-hidden rounded-lg" style={{ background: '#141210' }}>
        {sections.map(section => {
          const sectionTodos = activeTodos
            .filter(t => (t.projectId || 'inbox') === section.id)
            .sort((a, b) => b.createdAt - a.createdAt)
          const collapsed = collapsedMap[section.id] ?? defaultCollapsed(section.id, sectionTodos.length)
          return (
            <TaskSection
              key={section.id}
              section={section}
              todos={sectionTodos}
              collapsed={collapsed}
              onToggleCollapse={() => setSectionCollapsed(section.id, !collapsed)}
              onToggle={onToggle}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onAdd={title => onAdd(title, section.id === 'inbox' ? '' : section.id)}
            />
          )
        })}

        <CompletedSection
          todos={doneTodos}
          collapsed={completedCollapsed}
          onToggleCollapse={() => setSectionCollapsed('completed', !completedCollapsed)}
          onToggle={onToggle}
          onDelete={onDelete}
          onClearDone={onClearDone}
        />
      </div>

      {activeTodos.length === 0 && doneTodos.length === 0 && (
        <p className="font-mono text-[10px] text-ash-700 text-center mt-6">No tasks anywhere. Add one above.</p>
      )}
    </div>
  )
}
