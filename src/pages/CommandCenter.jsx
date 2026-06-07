import { useState, useEffect } from 'react'
import { LogOut, Zap, CheckCircle2, Circle } from 'lucide-react'
import { PHASES } from '../constants/data'
import { useProjects } from '../hooks/useProjects'
import { useLogs } from '../hooks/useLogs'
import { useTasks } from '../hooks/useTasks'
import { useTodos } from '../hooks/useTodos'
import { useGrow } from '../hooks/useGrow'
import ProjectsView from '../views/ProjectsView'
import LogsView from '../views/LogsView'
import KanbanView from '../views/KanbanView'
import StatsView from '../views/StatsView'
import TasksView from '../views/TasksView'
import GrowView from '../views/GrowView'
import LaunchView from '../views/LaunchView'

const TABS = [
  { id: 'home',     label: 'HOME' },
  { id: 'tasks',    label: 'TASKS' },
  { id: 'projects', label: 'PROJECTS' },
  { id: 'logs',     label: 'LOGS' },
  { id: 'plan',     label: 'MASTER PLAN' },
  { id: 'stats',    label: 'STATS' },
  { id: 'grow',     label: 'GROW' },
  { id: 'launch',   label: 'LAUNCH' },
]

function getGreeting() {
  const h = new Date().getHours()
  if (h < 5)  return 'Still up,'
  if (h < 12) return 'Good morning,'
  if (h < 17) return 'Good afternoon,'
  if (h < 21) return 'Good evening,'
  return 'Late shift,'
}

function HomeView({ projects, logs, streak, todos }) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 60); return () => clearTimeout(t) }, [])
  const reveal = (delay) => ({
    opacity: loaded ? 1 : 0,
    transform: loaded ? 'translateY(0)' : 'translateY(12px)',
    transition: `opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
  })

  const now = new Date()
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const active = projects.filter(p => p.status === 'in-progress').length
  const avgProgress = Math.round(projects.reduce((s, p) => s + p.progress, 0) / projects.length)
  const loggedToday = logs.some(l => l.date === now.toISOString().slice(0, 10))
  const openTasks   = todos.filter(t => !t.done)
  const recentTasks = openTasks.slice(0, 4)
  const lastLog     = logs[0] ?? null   // logs are newest-first

  return (
    <div className="max-w-2xl">
      {/* Greeting */}
      <div style={reveal(0)} className="mb-10">
        <p className="font-mono text-xs tracking-[0.3em] text-ember-600/60 mb-4">SYS::WELCOME</p>
        <h1 className="font-serif leading-tight mb-4" style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)' }}>
          {getGreeting()}
          <br />
          <span className="italic text-ember-400">Jojo.</span>
        </h1>
        <p className="font-mono text-xs text-ash-600">{dateStr}</p>
      </div>

      {/* Quick stats */}
      <div style={reveal(0.1)} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'OPEN TASKS',    value: openTasks.length > 0 ? openTasks.length : '—' },
          { label: 'AVG PROGRESS',  value: `${avgProgress}%` },
          { label: 'LOG STREAK',    value: streak > 0 ? `${streak}d` : '—' },
          { label: 'TODAY',         value: loggedToday ? '✓ Logged' : '— Not yet' },
        ].map(stat => (
          <div key={stat.label} className="border border-forge-700/60 p-3" style={{ background: '#141210' }}>
            <div className="font-mono text-lg text-ember-300 leading-none mb-1">{stat.value}</div>
            <div className="font-mono text-[9px] text-ash-700 tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Today's open tasks */}
      {recentTasks.length > 0 && (
        <div style={{ ...reveal(0.15), background: '#141210' }} className="border border-forge-700/60 p-4 mb-6">
          <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-3">
            OPEN TASKS{openTasks.length > 4 ? ` (${openTasks.length})` : ''}
          </h3>
          <ul className="space-y-2">
            {recentTasks.map(t => (
              <li key={t.id} className="flex items-start gap-2">
                <div className="w-3 h-3 border border-ash-600/50 shrink-0 mt-0.5" />
                <span className="font-sans text-xs text-ash-400 leading-snug">{t.title}</span>
              </li>
            ))}
          </ul>
          {openTasks.length > 4 && (
            <p className="font-mono text-[9px] text-ash-700 mt-2">+{openTasks.length - 4} more in TASKS tab</p>
          )}
        </div>
      )}

      {/* Last log */}
      {lastLog && (
        <div style={{ ...reveal(0.18), background: '#141210' }} className="border border-forge-700/40 p-4 mb-6">
          <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-2">LAST SESSION</h3>
          <p className="font-mono text-[9px] text-ash-700 mb-1.5">{lastLog.date}</p>
          <p className="font-sans text-xs text-ash-400 leading-relaxed line-clamp-2">{lastLog.did}</p>
          {lastLog.next && (
            <p className="font-mono text-[10px] text-ember-600/60 mt-2">→ {lastLog.next}</p>
          )}
        </div>
      )}

      {/* Build progress */}
      <div style={{ ...reveal(0.18), background: '#141210' }} className="border border-forge-700/60 p-5">
        <h2 className="font-mono text-[10px] tracking-[0.25em] text-ash-600 mb-5">BUILD PROGRESS</h2>
        <div className="space-y-3">
          {PHASES.map(phase => (
            <div key={phase.num} className="flex items-center gap-3">
              <div className="w-4 shrink-0">
                {phase.done
                  ? <CheckCircle2 size={13} className="text-ember-500" />
                  : <Circle size={13} className="text-forge-600" />}
              </div>
              <span className="font-mono text-[10px] text-ash-700 w-6 shrink-0">P{phase.num}</span>
              <div className="flex-1 h-px bg-forge-800 relative overflow-hidden">
                {phase.done && <div className="absolute inset-0 bg-ember-600/40" />}
              </div>
              <div className="text-right">
                <span className={`font-mono text-[10px] ${phase.done ? 'text-ember-400' : 'text-ash-600'}`}>
                  {phase.label}
                </span>
                <span className="font-mono text-[9px] text-ash-700 ml-2 hidden sm:inline">— {phase.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function CommandCenter({ onLogout }) {
  const [activeTab, setActiveTab] = useState('home')
  const { projects, updateProject } = useProjects()
  const { logs, addLog, deleteLog, streak } = useLogs()
  const { tasks, addTask, updateTask, moveTask, deleteTask } = useTasks()
  const { todos, addTodo, toggleTodo, updateTodo, deleteTodo, clearDone } = useTodos()
  const { items: growItems, addItem: addGrow, updateItem: updateGrow, deleteItem: deleteGrow } = useGrow()

  const now = new Date()
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0d0b0a' }}>

      {/* ── Top bar ── */}
      <header
        className="border-b border-forge-700/60 px-6 h-14 flex items-center justify-between shrink-0 sticky top-0 z-30"
        style={{ background: 'rgba(13,11,10,0.97)', backdropFilter: 'blur(8px)' }}
      >
        <div className="flex items-center gap-4">
          <Zap size={13} className="text-ember-500" />
          <span className="font-mono text-xs tracking-[0.22em] text-ash-500">JOJO / COMMAND CENTER</span>
          <span className="font-mono text-[10px] text-ember-500/70 bg-ember-500/5 border border-ember-500/20 px-2 py-0.5 tracking-wider hidden sm:inline">
            AUTHENTICATED
          </span>
        </div>
        <div className="flex items-center gap-6">
          <span className="font-mono text-xs text-ash-600 hidden md:inline">{dateStr}</span>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 font-mono text-xs text-ash-600 hover:text-ember-400 transition-colors tracking-wider"
          >
            <LogOut size={12} /><span className="hidden sm:inline">LOGOUT</span>
          </button>
        </div>
      </header>

      {/* ── Tab nav ── */}
      <nav
        className="border-b border-forge-800 px-6 flex items-center gap-0 shrink-0 sticky z-20 overflow-x-auto"
        style={{ background: 'rgba(13,11,10,0.97)', backdropFilter: 'blur(8px)', top: '3.5rem' }}
      >
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="font-mono text-[10px] tracking-[0.18em] px-4 py-3.5 transition-colors duration-150 shrink-0 border-b-2"
            style={{
              color: activeTab === tab.id ? '#c8a46e' : '#4d4740',
              borderBottomColor: activeTab === tab.id ? '#c8a46e' : 'transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* ── Content ── */}
      <main key={activeTab} className="flex-1 max-w-6xl mx-auto w-full px-6 py-8 animate-fade-up">
        {activeTab === 'home' && (
          <HomeView projects={projects} logs={logs} streak={streak} todos={todos} />
        )}
        {activeTab === 'tasks' && (
          <TasksView
            projects={projects}
            todos={todos}
            onAdd={addTodo}
            onToggle={toggleTodo}
            onUpdate={updateTodo}
            onDelete={deleteTodo}
            onClearDone={clearDone}
          />
        )}
        {activeTab === 'projects' && (
          <ProjectsView projects={projects} onUpdate={updateProject} />
        )}
        {activeTab === 'logs' && (
          <LogsView
            projects={projects}
            logs={logs}
            onAddLog={addLog}
            onDeleteLog={deleteLog}
            streak={streak}
          />
        )}
        {activeTab === 'plan' && (
          <KanbanView
            projects={projects}
            tasks={tasks}
            onAdd={addTask}
            onUpdate={updateTask}
            onMove={moveTask}
            onDelete={deleteTask}
          />
        )}
        {activeTab === 'stats' && (
          <StatsView projects={projects} logs={logs} tasks={tasks} />
        )}
        {activeTab === 'grow' && (
          <GrowView
            items={growItems}
            onAdd={addGrow}
            onUpdate={updateGrow}
            onDelete={deleteGrow}
          />
        )}
        {activeTab === 'launch' && <LaunchView />}
      </main>
    </div>
  )
}
