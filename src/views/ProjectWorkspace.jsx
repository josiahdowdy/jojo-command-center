import { useState, useCallback, useRef, useEffect } from 'react'
import { ArrowLeft, Plus, X, Check, Pencil, ChevronDown, ChevronUp, GripVertical, Lock } from 'lucide-react'

const BRIDGE_URL = 'http://localhost:4100'

// ─── helpers ────────────────────────────────────────────────────
const uid = () => `id_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

const STATUS_CFG = {
  'in-progress': { dot: '#c8a46e', label: 'In Progress' },
  'not-started': { dot: '#6b6358', label: 'Not Started' },
  'on-hold':     { dot: '#ca8a04', label: 'On Hold' },
  shipped:       { dot: '#16a34a', label: 'Shipped' },
}

// ─── WorkspaceTask ────────────────────────────────────────────────
function WorkspaceTask({ task, onToggle, onUpdate, onDelete }) {
  const [editingTitle, setEditingTitle] = useState(false)
  const [title,        setTitle]        = useState(task.text)
  const [showNotes,    setShowNotes]    = useState(false)
  const [notes,        setNotes]        = useState(task.notes || '')

  function saveTitle() {
    const t = title.trim()
    if (t) onUpdate(task.id, { text: t })
    else setTitle(task.text)
    setEditingTitle(false)
  }

  function saveNotes() {
    onUpdate(task.id, { notes: notes.trim() })
  }

  return (
    <div className={`group transition-colors ${task.done ? 'opacity-50' : ''}`}>
      <div className="flex items-start gap-2.5 py-1.5 px-1">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className="w-4 h-4 border shrink-0 flex items-center justify-center transition-colors mt-0.5"
          style={{
            borderColor: task.done ? '#b8864e' : '#3d3730',
            background:  task.done ? '#b8864e' : 'transparent',
          }}
        >
          {task.done && <Check size={9} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
        </button>

        {/* Title */}
        <div className="flex-1 min-w-0">
          {editingTitle ? (
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={e => {
                if (e.key === 'Enter') saveTitle()
                if (e.key === 'Escape') { setTitle(task.text); setEditingTitle(false) }
              }}
              className="w-full font-sans text-sm text-ash-200 bg-transparent border-b border-ember-700 focus:outline-none pb-0.5"
            />
          ) : (
            <span
              onDoubleClick={() => setEditingTitle(true)}
              className={`font-sans text-sm leading-snug cursor-text block ${task.done ? 'line-through text-ash-600' : 'text-ash-300'}`}
              title="Double-click to edit"
            >
              {task.text}
            </span>
          )}
          {task.notes && !showNotes && (
            <p className="font-sans text-xs text-ash-700 truncate mt-0.5 leading-snug">{task.notes}</p>
          )}
        </div>

        {/* Actions (hover) */}
        <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setShowNotes(s => !s)}
            className="text-ash-700 hover:text-ash-400 transition-colors p-1"
            title={showNotes ? 'Hide notes' : 'Add / view notes'}
          >
            {showNotes ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
          </button>
          <button
            onClick={() => setEditingTitle(true)}
            className="text-ash-700 hover:text-ash-400 transition-colors p-1"
          >
            <Pencil size={10} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="text-ash-700 hover:text-ember-500 transition-colors p-1"
          >
            <X size={10} />
          </button>
        </div>
      </div>

      {/* Notes area */}
      {showNotes && (
        <div className="ml-6 mb-2">
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            onBlur={saveNotes}
            placeholder="Notes for this task…"
            rows={2}
            className="w-full font-sans text-xs text-ash-400 border border-forge-700/50 px-2 py-1.5 focus:outline-none focus:border-ember-700/50 resize-none placeholder-ash-700 leading-relaxed"
            style={{ background: '#0d0b0a' }}
          />
        </div>
      )}
    </div>
  )
}

// ─── TaskSection ──────────────────────────────────────────────────
function TaskSection({ section, tasks, onUpdateSection, onDeleteSection, onAddTask, onToggleTask, onUpdateTask, onDeleteTask }) {
  const [editingTitle, setEditingTitle]  = useState(false)
  const [sectionTitle, setSectionTitle]  = useState(section.title)
  const [addingTask,   setAddingTask]    = useState(false)
  const [newTaskText,  setNewTaskText]   = useState('')
  const inputRef = useRef(null)

  function saveTitle() {
    const t = sectionTitle.trim()
    if (t) onUpdateSection(section.id, { title: t })
    else setSectionTitle(section.title)
    setEditingTitle(false)
  }

  function submitTask(e) {
    e?.preventDefault()
    if (!newTaskText.trim()) { setAddingTask(false); return }
    onAddTask(section.id, newTaskText.trim())
    setNewTaskText('')
    // Keep the form open for rapid adding
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  const doneTasks = tasks.filter(t => t.done).length

  return (
    <div className="mb-5">
      {/* Section header */}
      <div className="flex items-center gap-2 mb-1.5 group/sec">
        <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: '#c8a46e40', border: '1px solid #c8a46e60' }} />
        {editingTitle ? (
          <input
            autoFocus
            value={sectionTitle}
            onChange={e => setSectionTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={e => {
              if (e.key === 'Enter') saveTitle()
              if (e.key === 'Escape') { setSectionTitle(section.title); setEditingTitle(false) }
            }}
            className="flex-1 font-mono text-[11px] tracking-wider text-ash-400 bg-transparent border-b border-ember-700/60 focus:outline-none pb-0.5"
          />
        ) : (
          <span
            onDoubleClick={() => setEditingTitle(true)}
            className="font-mono text-[11px] tracking-[0.15em] text-ash-500 cursor-text flex-1"
            title="Double-click to rename"
          >
            {section.title}
          </span>
        )}
        <span className="font-mono text-[9px] text-ash-700">{doneTasks}/{tasks.length}</span>
        <div className="flex items-center gap-0.5 opacity-0 group-hover/sec:opacity-100 transition-opacity">
          <button
            onClick={() => { setAddingTask(true); setTimeout(() => inputRef.current?.focus(), 50) }}
            className="font-mono text-[9px] text-ash-700 hover:text-ember-400 transition-colors px-1.5 py-0.5 border border-forge-700/40 hover:border-ember-700/30"
          >
            + task
          </button>
          <button
            onClick={() => onDeleteSection(section.id)}
            className="text-ash-700 hover:text-ember-500 transition-colors p-0.5 ml-1"
            title="Delete section"
          >
            <X size={10} />
          </button>
        </div>
      </div>

      {/* Tasks list */}
      <div className="border-l border-forge-800 ml-1 pl-2">
        {tasks.length === 0 && !addingTask && (
          <p className="font-mono text-[10px] text-ash-800 py-1 pl-1">No tasks yet</p>
        )}
        {tasks.map(task => (
          <WorkspaceTask
            key={task.id}
            task={task}
            onToggle={onToggleTask}
            onUpdate={onUpdateTask}
            onDelete={onDeleteTask}
          />
        ))}

        {/* Add task form */}
        {addingTask ? (
          <form onSubmit={submitTask} className="flex items-center gap-2 py-1 pl-1">
            <input
              ref={inputRef}
              value={newTaskText}
              onChange={e => setNewTaskText(e.target.value)}
              onKeyDown={e => e.key === 'Escape' && setAddingTask(false)}
              placeholder="Task name…"
              className="flex-1 font-sans text-sm text-ash-200 bg-transparent border-b border-ember-700/60 focus:outline-none pb-0.5 placeholder-ash-700"
            />
            <button type="submit" className="font-mono text-[9px] text-ember-400 hover:text-ember-300 transition-colors shrink-0">ADD</button>
            <button type="button" onClick={() => setAddingTask(false)} className="text-ash-700 hover:text-ash-500 transition-colors shrink-0"><X size={10} /></button>
          </form>
        ) : (
          <button
            onClick={() => { setAddingTask(true); setTimeout(() => inputRef.current?.focus(), 50) }}
            className="flex items-center gap-1.5 font-mono text-[10px] text-ash-700 hover:text-ash-500 transition-colors py-1 pl-1 mt-0.5"
          >
            <Plus size={9} />add task
          </button>
        )}
      </div>
    </div>
  )
}

// ─── ClaudePanel — prompt a Claude Code session on this project's folder ──
function ClaudePanel({ project }) {
  const [prompt,  setPrompt]  = useState('')
  const [output,  setOutput]  = useState('')
  const [running, setRunning] = useState(false)
  const outputRef = useRef(null)
  const abortRef  = useRef(null)

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight
  }, [output])

  async function submit(e) {
    e?.preventDefault()
    const p = prompt.trim()
    if (!p || running) return
    setRunning(true)
    setOutput('')
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch(`${BRIDGE_URL}/claude`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ localPath: project.localPath, prompt: p }),
        signal: controller.signal,
      })
      const reader = res.body?.getReader()
      if (!reader) { setOutput('No response stream from bridge.'); return }
      const decoder = new TextDecoder()
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        setOutput(prev => prev + decoder.decode(value, { stream: true }))
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setOutput(prev => prev + '\n[error] could not reach bridge — is "npm run bridge" running?\n')
      }
    } finally {
      setRunning(false)
      abortRef.current = null
    }
  }

  function cancel() { abortRef.current?.abort() }

  return (
    <div className="mt-6 border border-forge-700/40 p-4" style={{ background: '#141210' }}>
      <div className="flex items-center justify-between mb-3 gap-3">
        <span className="font-mono text-[10px] tracking-[0.2em] text-ash-600 shrink-0">ASK CLAUDE CODE</span>
        <span className="font-mono text-[9px] text-ash-700 truncate" title={project.localPath}>{project.localPath}</span>
      </div>

      <form onSubmit={submit} className="flex items-center gap-2 mb-3">
        <input
          value={prompt}
          onChange={e => setPrompt(e.target.value)}
          placeholder="e.g. add a dark mode toggle to the settings page…"
          disabled={running}
          className="flex-1 font-sans text-sm text-ash-200 bg-transparent border-b border-ember-700/60 focus:outline-none pb-1 placeholder-ash-700 disabled:opacity-50"
        />
        {running ? (
          <button type="button" onClick={cancel}
            className="font-mono text-[10px] text-ember-500 hover:text-ember-400 transition-colors border border-ember-700/40 px-3 py-1.5 shrink-0">
            CANCEL
          </button>
        ) : (
          <button type="submit" disabled={!prompt.trim()}
            className="font-mono text-[10px] text-ember-400 hover:text-ember-300 transition-colors border border-ember-700/40 px-3 py-1.5 disabled:opacity-40 shrink-0">
            SEND →
          </button>
        )}
      </form>

      {output && (
        <pre
          ref={outputRef}
          className="font-mono text-[11px] text-ash-400 whitespace-pre-wrap leading-relaxed overflow-y-auto p-3 border border-forge-800"
          style={{ background: '#0d0b0a', maxHeight: 320 }}
        >
          {output}
        </pre>
      )}

      <p className="font-mono text-[8px] text-ash-800 mt-2 leading-relaxed">
        Runs "claude -p" in this project's folder via the local bridge — no permission-skipping
        flag is passed, so if Claude needs to ask permission for a file edit or command, this
        will stall with no way to respond. Cancel and try a more specific prompt if that happens.
      </p>
    </div>
  )
}

// ─── ProjectWorkspace (main) ──────────────────────────────────────
export default function ProjectWorkspace({ project, onUpdate, onBack }) {
  const [notesVal, setNotesVal] = useState(project.notes || '')
  const [notesSaved, setNotesSaved] = useState(true)

  // ── derived task/section data ──
  const sections = project.workspaceSections || []
  const allTasks = project.workspaceTasks    || []

  // unsectioned = tasks with no sectionId or sectionId not in sections
  const sectionIds = new Set(sections.map(s => s.id))
  const unsectioned = allTasks.filter(t => !t.sectionId || !sectionIds.has(t.sectionId))

  const cfg = STATUS_CFG[project.status] ?? STATUS_CFG['not-started']

  // ── notes ──────────────────────────────────────────────────────
  function handleNotesSave() {
    onUpdate(project.id, { notes: notesVal })
    setNotesSaved(true)
  }

  // ── sections ───────────────────────────────────────────────────
  function addSection() {
    const section = { id: uid(), title: 'New Section' }
    onUpdate(project.id, { workspaceSections: [...sections, section] })
  }

  function updateSection(id, changes) {
    onUpdate(project.id, {
      workspaceSections: sections.map(s => s.id === id ? { ...s, ...changes } : s),
    })
  }

  function deleteSection(id) {
    // Move tasks in that section to unsectioned
    onUpdate(project.id, {
      workspaceSections: sections.filter(s => s.id !== id),
      workspaceTasks:    allTasks.map(t => t.sectionId === id ? { ...t, sectionId: null } : t),
    })
  }

  // ── tasks ──────────────────────────────────────────────────────
  function addTask(sectionId, text) {
    const task = { id: uid(), sectionId, text, done: false, notes: '', createdAt: Date.now() }
    onUpdate(project.id, { workspaceTasks: [...allTasks, task] })
  }

  function addUnsectionedTask(text) {
    addTask(null, text)
  }

  function toggleTask(id) {
    onUpdate(project.id, {
      workspaceTasks: allTasks.map(t => t.id === id ? { ...t, done: !t.done } : t),
    })
  }

  function updateTask(id, changes) {
    onUpdate(project.id, {
      workspaceTasks: allTasks.map(t => t.id === id ? { ...t, ...changes } : t),
    })
  }

  function deleteTask(id) {
    onUpdate(project.id, {
      workspaceTasks: allTasks.filter(t => t.id !== id),
    })
  }

  const totalTasks = allTasks.length
  const doneTasks  = allTasks.filter(t => t.done).length

  // ── render ─────────────────────────────────────────────────────
  return (
    <div className="animate-fade-up">
      {/* ── Workspace header ── */}
      <div className="flex items-start gap-4 mb-6 flex-wrap">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors border border-forge-700/40 hover:border-ember-700/30 px-3 py-2 shrink-0 mt-0.5"
        >
          <ArrowLeft size={10} /> BACK
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap mb-1">
            <span className="text-2xl leading-none">{project.emoji}</span>
            <h2 className="font-serif text-2xl text-stone-100 leading-tight">{project.name}</h2>
            {!project.isPublic && (
              <span className="flex items-center gap-1 font-mono text-[9px] text-ash-700 border border-forge-700/50 px-1.5 py-0.5">
                <Lock size={8} />PRIVATE
              </span>
            )}
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-[10px] flex items-center gap-1.5" style={{ color: cfg.dot }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />{cfg.label}
            </span>
            <span className="font-mono text-[10px] text-ash-600">{project.category}</span>
            {project.currentFocus && (
              <span className="font-mono text-[10px] text-ash-600">— {project.currentFocus}</span>
            )}
          </div>
        </div>

        {/* Progress + task count */}
        <div className="flex items-center gap-4 shrink-0">
          {totalTasks > 0 && (
            <div className="text-center">
              <div className="font-mono text-lg text-ember-300 leading-none">{doneTasks}/{totalTasks}</div>
              <div className="font-mono text-[9px] text-ash-700 mt-0.5">tasks done</div>
            </div>
          )}
          <div className="text-center">
            <div className="font-mono text-lg text-ember-300 leading-none">{project.progress}%</div>
            <div className="font-mono text-[9px] text-ash-700 mt-0.5">progress</div>
          </div>
        </div>
      </div>

      {/* ── Main 2-column layout ── */}
      <div className="grid lg:grid-cols-[38%_1fr] gap-6">

        {/* ── LEFT: Notes ── */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.2em] text-ash-600">NOTES</span>
            {!notesSaved && (
              <button
                onClick={handleNotesSave}
                className="font-mono text-[9px] text-ember-400 hover:text-ember-300 transition-colors border border-ember-700/40 px-2 py-0.5"
              >
                SAVE
              </button>
            )}
            {notesSaved && notesVal && (
              <span className="font-mono text-[9px] text-ash-700">saved</span>
            )}
          </div>
          <textarea
            value={notesVal}
            onChange={e => { setNotesVal(e.target.value); setNotesSaved(false) }}
            onBlur={handleNotesSave}
            placeholder={`Notes, ideas, research, links, decisions for ${project.name}…\n\nThis is your scratch pad. Anything goes.`}
            className="flex-1 font-sans text-sm text-ash-300 border border-forge-700/60 px-4 py-3.5 focus:outline-none focus:border-ember-700/50 resize-none placeholder-ash-700 leading-relaxed min-h-[420px] lg:min-h-0 lg:h-full"
            style={{ background: '#141210' }}
          />
        </div>

        {/* ── RIGHT: Tasks ── */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <span className="font-mono text-[10px] tracking-[0.2em] text-ash-600">TASKS</span>
            <button
              onClick={addSection}
              className="flex items-center gap-1.5 font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors border border-forge-700/40 hover:border-ember-700/30 px-3 py-1.5"
            >
              <Plus size={9} />ADD SECTION
            </button>
          </div>

          <div
            className="border border-forge-700/50 p-4 flex-1 overflow-y-auto"
            style={{ background: '#141210', minHeight: 340 }}
          >
            {/* Unsectioned tasks */}
            {(unsectioned.length > 0 || sections.length === 0) && (
              <UnsectionedBlock
                tasks={unsectioned}
                onAdd={addUnsectionedTask}
                onToggle={toggleTask}
                onUpdate={updateTask}
                onDelete={deleteTask}
              />
            )}

            {/* Sections */}
            {sections.map(section => (
              <TaskSection
                key={section.id}
                section={section}
                tasks={allTasks.filter(t => t.sectionId === section.id)}
                onUpdateSection={updateSection}
                onDeleteSection={deleteSection}
                onAddTask={addTask}
                onToggleTask={toggleTask}
                onUpdateTask={updateTask}
                onDeleteTask={deleteTask}
              />
            ))}

            {/* Empty state */}
            {sections.length === 0 && unsectioned.length === 0 && (
              <div className="text-center py-10">
                <p className="font-mono text-xs text-ash-700 mb-1">No tasks yet.</p>
                <p className="font-mono text-[10px] text-ash-800">Add a section to organize, or add a task directly.</p>
              </div>
            )}

            {/* Add section prompt at bottom */}
            {sections.length > 0 && (
              <button
                onClick={addSection}
                className="flex items-center gap-1.5 font-mono text-[10px] text-ash-700 hover:text-ash-500 transition-colors mt-3 py-1"
              >
                <Plus size={9} />add section
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Milestones strip (if any) ── */}
      {project.milestones?.length > 0 && (
        <div className="mt-6 border border-forge-700/40 p-4" style={{ background: '#141210' }}>
          <span className="font-mono text-[10px] tracking-[0.2em] text-ash-600 block mb-3">MILESTONES</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {project.milestones.map(m => (
              <div key={m.id} className="flex items-start gap-2.5">
                <div className="w-3.5 h-3.5 border shrink-0 flex items-center justify-center mt-0.5"
                  style={{ borderColor: m.done ? '#b8864e' : '#3d3730', background: m.done ? '#b8864e' : 'transparent' }}>
                  {m.done && <Check size={8} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
                </div>
                <span className={`font-sans text-xs leading-snug ${m.done ? 'line-through text-ash-700' : 'text-ash-400'}`}>{m.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Ask Claude Code (only when this project has a linked folder) ── */}
      {project.localPath && <ClaudePanel project={project} />}
    </div>
  )
}

// ─── Unsectioned tasks block ──────────────────────────────────────
function UnsectionedBlock({ tasks, onAdd, onToggle, onUpdate, onDelete }) {
  const [addingTask,  setAddingTask]  = useState(false)
  const [newTaskText, setNewTaskText] = useState('')
  const inputRef = useRef(null)

  function submit(e) {
    e?.preventDefault()
    if (!newTaskText.trim()) { setAddingTask(false); return }
    onAdd(newTaskText.trim())
    setNewTaskText('')
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  return (
    <div className="mb-5">
      {tasks.map(task => (
        <WorkspaceTask
          key={task.id}
          task={task}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      ))}

      {addingTask ? (
        <form onSubmit={submit} className="flex items-center gap-2 py-1">
          <input
            ref={inputRef}
            autoFocus
            value={newTaskText}
            onChange={e => setNewTaskText(e.target.value)}
            onKeyDown={e => e.key === 'Escape' && setAddingTask(false)}
            placeholder="Task name…"
            className="flex-1 font-sans text-sm text-ash-200 bg-transparent border-b border-ember-700/60 focus:outline-none pb-0.5 placeholder-ash-700"
          />
          <button type="submit" className="font-mono text-[9px] text-ember-400 hover:text-ember-300 transition-colors shrink-0">ADD</button>
          <button type="button" onClick={() => setAddingTask(false)} className="text-ash-700 hover:text-ash-500 transition-colors shrink-0"><X size={10} /></button>
        </form>
      ) : (
        <button
          onClick={() => { setAddingTask(true); setTimeout(() => inputRef.current?.focus(), 50) }}
          className="flex items-center gap-1.5 font-mono text-[10px] text-ash-700 hover:text-ash-500 transition-colors py-1 mt-0.5"
        >
          <Plus size={9} />add task
        </button>
      )}
    </div>
  )
}
