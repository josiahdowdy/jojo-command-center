import { useState } from 'react'
import { Plus, X, Pencil, Check, GripVertical, ChevronDown, ChevronUp } from 'lucide-react'

const COLUMNS = [
  { id: 'backlog',    label: 'BACKLOG',     accent: '#4d4740' },
  { id: 'inprogress', label: 'IN PROGRESS', accent: '#c8a46e' },
  { id: 'review',    label: 'REVIEW',       accent: '#ca8a04' },
  { id: 'done',      label: 'DONE',         accent: '#16a34a' },
]

function TaskCard({ task, projects, onUpdate, onDelete, onDragStart }) {
  const [editing,   setEditing]   = useState(false)
  const [title,     setTitle]     = useState(task.title)
  const [showNotes, setShowNotes] = useState(false)
  const [notes,     setNotes]     = useState(task.notes || '')
  const project = projects.find(p => p.id === task.projectId)

  function saveTitle() {
    if (title.trim()) onUpdate(task.id, { title: title.trim() })
    else setTitle(task.title)
    setEditing(false)
  }

  function saveNotes() {
    onUpdate(task.id, { notes: notes.trim() })
  }

  return (
    <div
      draggable={!showNotes}
      onDragStart={e => !showNotes && onDragStart(e, task.id)}
      className="group border border-forge-700/60 cursor-grab active:cursor-grabbing hover:border-forge-600 transition-colors duration-150"
      style={{ background: '#0d0b0a' }}
    >
      <div className="flex items-start gap-2 p-3">
        <GripVertical size={12} className="text-ash-700 group-hover:text-ash-600 transition-colors shrink-0 mt-0.5" />

        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="flex items-center gap-1.5">
              <input
                autoFocus
                value={title}
                onChange={e => setTitle(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') saveTitle()
                  if (e.key === 'Escape') { setTitle(task.title); setEditing(false) }
                }}
                className="flex-1 font-sans text-xs text-ash-200 border-b border-ember-700 bg-transparent focus:outline-none pb-0.5"
              />
              <button onClick={saveTitle} className="text-ember-500 hover:text-ember-400 transition-colors">
                <Check size={11} />
              </button>
            </div>
          ) : (
            <p
              className="font-sans text-xs text-ash-300 leading-snug cursor-text"
              onDoubleClick={() => setEditing(true)}
              title="Double-click to edit"
            >
              {task.title}
            </p>
          )}

          {/* Project tag + notes toggle */}
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {project && (
              <div className="flex items-center gap-1">
                <span className="text-[10px] leading-none">{project.emoji}</span>
                <span className="font-mono text-[9px] text-ash-700">{project.name}</span>
              </div>
            )}
            <button
              onClick={() => setShowNotes(s => !s)}
              className="font-mono text-[9px] text-ash-700 hover:text-ash-500 transition-colors flex items-center gap-0.5"
            >
              {showNotes ? <ChevronUp size={9} /> : <ChevronDown size={9} />}
              {task.notes ? 'notes' : 'add note'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => setEditing(true)} className="text-ash-700 hover:text-ash-400 transition-colors p-0.5" title="Edit">
            <Pencil size={10} />
          </button>
          <button onClick={() => onDelete(task.id)} className="text-ash-700 hover:text-ember-500 transition-colors p-0.5" title="Delete">
            <X size={10} />
          </button>
        </div>
      </div>

      {/* Notes panel */}
      {showNotes && (
        <div className="px-3 pb-3 border-t border-forge-800 pt-2">
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            onBlur={saveNotes}
            placeholder="Add notes…"
            rows={2}
            className="w-full font-sans text-xs text-ash-400 border border-forge-700/50 px-2 py-1.5 focus:outline-none focus:border-ember-700/60 resize-none placeholder-ash-700 leading-relaxed"
            style={{ background: '#141210' }}
          />
        </div>
      )}
    </div>
  )
}

function AddTaskForm({ projects, onAdd, onCancel }) {
  const [title, setTitle] = useState('')
  const [projectId, setProjectId] = useState('')

  function submit(e) {
    e.preventDefault()
    if (!title.trim()) return
    onAdd(title, projectId)
    setTitle('')
    setProjectId('')
  }

  return (
    <form
      onSubmit={submit}
      className="border border-forge-600/60 p-3 space-y-2"
      style={{ background: '#0d0b0a' }}
    >
      <input
        autoFocus
        value={title}
        onChange={e => setTitle(e.target.value)}
        onKeyDown={e => e.key === 'Escape' && onCancel()}
        placeholder="Task title…"
        className="w-full font-sans text-xs text-ash-200 border border-forge-600 px-2 py-1.5 focus:outline-none focus:border-ember-700 placeholder-ash-700"
        style={{ background: '#141210' }}
      />
      <select
        value={projectId}
        onChange={e => setProjectId(e.target.value)}
        className="w-full font-mono text-[10px] text-ash-400 border border-forge-600 px-2 py-1.5 focus:outline-none focus:border-ember-700"
        style={{ background: '#141210' }}
      >
        <option value="">No project</option>
        {projects.map(p => (
          <option key={p.id} value={p.id}>{p.emoji} {p.name}</option>
        ))}
      </select>
      <div className="flex gap-2">
        <button
          type="submit"
          className="font-mono text-[10px] text-stone-900 bg-ember-600 hover:bg-ember-500 transition-colors px-3 py-1"
        >
          ADD
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="font-mono text-[10px] text-ash-600 hover:text-ash-400 transition-colors px-2 py-1"
        >
          CANCEL
        </button>
      </div>
    </form>
  )
}

function KanbanColumn({ col, tasks, projects, onAdd, onUpdate, onDelete, onMove }) {
  const [adding, setAdding] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const colTasks = tasks.filter(t => t.column === col.id)

  function handleDragStart(e, taskId) {
    e.dataTransfer.setData('taskId', taskId)
    e.dataTransfer.effectAllowed = 'move'
  }

  function handleDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOver(true)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragOver(false)
    const taskId = e.dataTransfer.getData('taskId')
    if (taskId) onMove(taskId, col.id)
  }

  return (
    <div className="flex flex-col min-w-0">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-forge-800">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full" style={{ background: col.accent }} />
          <span className="font-mono text-[10px] tracking-[0.2em] text-ash-600">{col.label}</span>
        </div>
        <span className="font-mono text-[10px] text-ash-700">{colTasks.length}</span>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className="flex-1 space-y-2 min-h-24 transition-colors rounded"
        style={{
          background: dragOver ? 'rgba(200,164,110,0.04)' : 'transparent',
          outline: dragOver ? '1px dashed rgba(200,164,110,0.25)' : '1px dashed transparent',
        }}
      >
        {colTasks.length === 0 && !dragOver && (
          <div className="py-4 text-center">
            <p className="font-mono text-[10px] text-ash-700">empty</p>
          </div>
        )}
        {colTasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            projects={projects}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onDragStart={handleDragStart}
          />
        ))}
      </div>

      {/* Add task */}
      <div className="mt-3">
        {adding ? (
          <AddTaskForm
            projects={projects}
            onAdd={(title, projectId) => { onAdd(col.id, title, projectId); setAdding(false) }}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <button
            onClick={() => setAdding(true)}
            className="w-full flex items-center gap-1.5 font-mono text-[10px] text-ash-700 hover:text-ash-500 transition-colors py-1.5 border border-dashed border-forge-700/50 hover:border-forge-600 justify-center"
          >
            <Plus size={10} />ADD TASK
          </button>
        )}
      </div>
    </div>
  )
}

export default function KanbanView({ projects, tasks, onAdd, onUpdate, onMove, onDelete }) {
  const totalDone = tasks.filter(t => t.column === 'done').length

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
        <div>
          <h2 className="font-mono text-xs tracking-[0.25em] text-ash-500 mb-1">MASTER PLAN</h2>
          <p className="font-mono text-[10px] text-ash-700">
            Drag cards between columns · Double-click a card title to edit
          </p>
        </div>
        <div className="flex gap-4 font-mono text-[10px] text-ash-700">
          <span><span className="text-ash-400">{tasks.length}</span> tasks</span>
          <span><span className="text-ember-400">{tasks.filter(t => t.column === 'inprogress').length}</span> in progress</span>
          <span><span style={{ color: '#16a34a' }}>{totalDone}</span> done</span>
        </div>
      </div>

      {/* Board */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {COLUMNS.map(col => (
          <KanbanColumn
            key={col.id}
            col={col}
            tasks={tasks}
            projects={projects}
            onAdd={onAdd}
            onUpdate={onUpdate}
            onDelete={onDelete}
            onMove={onMove}
          />
        ))}
      </div>
    </div>
  )
}
