import { useState, useRef, useEffect } from 'react'
import { Check, X, Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react'

const FILTERS = ['all', 'active', 'done']

// ── Custom checkbox ────────────────────────────────────────────
function Checkbox({ checked, onChange }) {
  return (
    <button
      onClick={onChange}
      className="w-4 h-4 border shrink-0 flex items-center justify-center transition-all duration-150 mt-0.5"
      style={{
        borderColor: checked ? '#b8864e' : '#4d4740',
        background: checked ? '#b8864e' : 'transparent',
      }}
      aria-checked={checked}
      role="checkbox"
    >
      {checked && <Check size={9} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
    </button>
  )
}

// ── Single task row ────────────────────────────────────────────
function TaskRow({ todo, projects, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [titleDraft, setTitleDraft] = useState(todo.title)
  const [showNotes, setShowNotes] = useState(false)
  const [notesDraft, setNotesDraft] = useState(todo.notes || '')
  const inputRef = useRef(null)

  useEffect(() => {
    if (editing && inputRef.current) inputRef.current.focus()
  }, [editing])

  function saveTitle() {
    if (titleDraft.trim()) onUpdate(todo.id, { title: titleDraft.trim() })
    else setTitleDraft(todo.title)
    setEditing(false)
  }

  function saveNotes() {
    onUpdate(todo.id, { notes: notesDraft.trim() })
  }

  const project = projects.find(p => p.id === todo.projectId)

  return (
    <div
      className="group border-b border-forge-800 last:border-b-0"
      style={{ background: '#141210' }}
    >
      {/* Main row */}
      <div className="flex items-start gap-3 px-4 py-3">
        <Checkbox checked={todo.done} onChange={() => onToggle(todo.id)} />

        <div className="flex-1 min-w-0">
          {editing ? (
            <input
              ref={inputRef}
              value={titleDraft}
              onChange={e => setTitleDraft(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={e => {
                if (e.key === 'Enter') saveTitle()
                if (e.key === 'Escape') { setTitleDraft(todo.title); setEditing(false) }
              }}
              className="w-full font-sans text-sm text-ash-200 bg-transparent border-b border-ember-700 focus:outline-none pb-0.5"
            />
          ) : (
            <span
              className={`font-sans text-sm leading-snug cursor-default select-text ${
                todo.done ? 'line-through text-ash-600' : 'text-ash-200'
              }`}
            >
              {todo.title}
            </span>
          )}

          {/* Project tag + notes toggle */}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {project && (
              <span className="font-mono text-[9px] text-ash-700 flex items-center gap-1">
                <span>{project.emoji}</span>
                <span>{project.name}</span>
              </span>
            )}
            {(todo.notes || !todo.done) && (
              <button
                onClick={() => setShowNotes(s => !s)}
                className="font-mono text-[9px] text-ash-700 hover:text-ash-500 transition-colors flex items-center gap-0.5"
              >
                {showNotes ? <ChevronUp size={9} /> : <ChevronDown size={9} />}
                {todo.notes ? 'notes' : 'add note'}
              </button>
            )}
          </div>
        </div>

        {/* Actions — visible on hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          {!todo.done && (
            <button
              onClick={() => setEditing(true)}
              className="p-1 text-ash-700 hover:text-ash-400 transition-colors"
              title="Edit"
            >
              <Pencil size={11} />
            </button>
          )}
          <button
            onClick={() => onDelete(todo.id)}
            className="p-1 text-ash-700 hover:text-ember-500 transition-colors"
            title="Delete"
          >
            <Trash2 size={11} />
          </button>
        </div>
      </div>

      {/* Notes panel */}
      {showNotes && (
        <div className="px-4 pb-3 pl-11">
          <textarea
            value={notesDraft}
            onChange={e => setNotesDraft(e.target.value)}
            onBlur={saveNotes}
            placeholder="Add a note…"
            rows={2}
            className="w-full font-sans text-xs text-ash-400 border border-forge-700/60 px-3 py-2 focus:outline-none focus:border-ember-700/60 resize-none placeholder-ash-700 leading-relaxed"
            style={{ background: '#1c1916' }}
          />
        </div>
      )}
    </div>
  )
}

// ── Quick-add form ─────────────────────────────────────────────
function QuickAdd({ projects, onAdd }) {
  const [title, setTitle] = useState('')
  const [projectId, setProjectId] = useState('')
  const [showProject, setShowProject] = useState(false)

  function submit(e) {
    e?.preventDefault()
    if (!title.trim()) return
    onAdd(title, projectId)
    setTitle('')
    setProjectId('')
    setShowProject(false)
  }

  return (
    <form
      onSubmit={submit}
      className="border border-forge-700/60 mb-6"
      style={{ background: '#141210' }}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Static empty checkbox as visual cue */}
        <div
          className="w-4 h-4 border shrink-0"
          style={{ borderColor: '#3d3730' }}
        />
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()}
          placeholder="Add a task… (press Enter)"
          className="flex-1 font-sans text-sm text-ash-300 bg-transparent focus:outline-none placeholder-ash-700"
        />
        <button
          type="button"
          onClick={() => setShowProject(s => !s)}
          className="font-mono text-[10px] text-ash-700 hover:text-ash-500 transition-colors shrink-0"
        >
          tag
        </button>
        {title.trim() && (
          <button
            type="submit"
            className="font-mono text-[10px] text-ember-400 hover:text-ember-300 transition-colors shrink-0"
          >
            ADD →
          </button>
        )}
      </div>

      {showProject && (
        <div className="px-4 pb-3 border-t border-forge-800 pt-2">
          <select
            value={projectId}
            onChange={e => setProjectId(e.target.value)}
            className="font-mono text-[10px] text-ash-400 border border-forge-700/60 px-2 py-1.5 focus:outline-none focus:border-ember-700"
            style={{ background: '#1c1916' }}
          >
            <option value="">No project</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.emoji} {p.name}</option>
            ))}
          </select>
        </div>
      )}
    </form>
  )
}

// ── Main ───────────────────────────────────────────────────────
export default function TasksView({ projects, todos, onAdd, onToggle, onUpdate, onDelete, onClearDone }) {
  const [filter, setFilter] = useState('active')

  const active = todos.filter(t => !t.done)
  const done   = todos.filter(t => t.done)

  const visible = filter === 'all'    ? todos
                : filter === 'active' ? active
                : done

  // Sort: active by createdAt desc, done by doneAt desc
  const sorted = [...visible].sort((a, b) => {
    if (filter === 'done') return (b.doneAt || 0) - (a.doneAt || 0)
    return b.createdAt - a.createdAt
  })

  return (
    <div className="max-w-2xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="font-mono text-xs tracking-[0.25em] text-ash-500 mb-1">TASKS</h2>
          <p className="font-mono text-[10px] text-ash-700">
            {active.length} remaining · {done.length} done
          </p>
        </div>
        {done.length > 0 && (
          <button
            onClick={onClearDone}
            className="font-mono text-[10px] text-ash-700 hover:text-ember-400 transition-colors border border-forge-700/40 hover:border-ember-700/30 px-3 py-1.5"
          >
            Clear {done.length} done
          </button>
        )}
      </div>

      {/* Quick add */}
      <QuickAdd projects={projects} onAdd={onAdd} />

      {/* Filter tabs */}
      <div className="flex items-center gap-0 border-b border-forge-800 mb-4">
        {FILTERS.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className="font-mono text-[10px] tracking-[0.15em] px-4 py-2.5 capitalize transition-colors border-b-2"
            style={{
              color: filter === f ? '#c8a46e' : '#4d4740',
              borderBottomColor: filter === f ? '#c8a46e' : 'transparent',
            }}
          >
            {f.toUpperCase()}
            {f === 'active' && active.length > 0 && (
              <span className="ml-1.5 font-mono text-[9px] text-ash-600">({active.length})</span>
            )}
            {f === 'done' && done.length > 0 && (
              <span className="ml-1.5 font-mono text-[9px] text-ash-700">({done.length})</span>
            )}
          </button>
        ))}
      </div>

      {/* Task list */}
      {sorted.length === 0 ? (
        <div className="py-12 text-center border border-forge-800" style={{ background: '#141210' }}>
          <p className="font-mono text-xs text-ash-700">
            {filter === 'done' ? 'Nothing completed yet.' : 'No tasks. Add one above.'}
          </p>
        </div>
      ) : (
        <div className="border border-forge-700/60 overflow-hidden" style={{ background: '#141210' }}>
          {sorted.map(todo => (
            <TaskRow
              key={todo.id}
              todo={todo}
              projects={projects}
              onToggle={onToggle}
              onUpdate={onUpdate}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}

      {/* All-done celebration */}
      {active.length === 0 && todos.length > 0 && filter !== 'done' && (
        <p className="font-mono text-[10px] text-ember-600/50 text-center mt-6 tracking-wider">
          ✓ All done. Clean slate.
        </p>
      )}
    </div>
  )
}
