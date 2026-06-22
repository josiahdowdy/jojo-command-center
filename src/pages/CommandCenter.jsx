import { useState, useEffect, useRef } from 'react'
import {
  LogOut, Zap, CheckCircle2, Circle, Search, ArrowLeft,
  Home, CheckSquare, FolderOpen, Columns3, MoreHorizontal,
  BookOpen, BarChart3, Sprout, Rocket,
} from 'lucide-react'
import StarField from '../components/StarField'
import { PHASES } from '../constants/data'
import { useProjects } from '../hooks/useProjects'
import { useLogs } from '../hooks/useLogs'
import { useTasks } from '../hooks/useTasks'
import { useTodos } from '../hooks/useTodos'
import { useGrow } from '../hooks/useGrow'
import { useIsMobile } from '../hooks/useIsMobile'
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

// Primary bottom-nav tabs (mobile) + the rest tucked behind "More"
const BOTTOM_TABS = [
  { id: 'home',     label: 'Home',     icon: Home },
  { id: 'tasks',    label: 'Tasks',    icon: CheckSquare },
  { id: 'projects', label: 'Projects', icon: FolderOpen },
  { id: 'plan',     label: 'Plan',     icon: Columns3 },
]
const MORE_TABS = [
  { id: 'logs',   label: 'Logs',   icon: BookOpen },
  { id: 'stats',  label: 'Stats',  icon: BarChart3 },
  { id: 'grow',   label: 'Grow',   icon: Sprout },
  { id: 'launch', label: 'Launch', icon: Rocket },
]

function getGreeting() {
  const h = new Date().getHours()
  if (h < 5)  return 'Still up,'
  if (h < 12) return 'Good morning,'
  if (h < 17) return 'Good afternoon,'
  if (h < 21) return 'Good evening,'
  return 'Late shift,'
}

// ── Quick Switcher — centered modal on desktop, full-screen on mobile ──
function QuickSwitcher({ projects, onSelect, onClose, isMobile }) {
  const [query, setQuery]   = useState('')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])
  useEffect(() => setCursor(0), [query])

  const results = projects
    .filter(p =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 7)

  function pick(project) { onSelect(project); onClose() }

  function onKey(e) {
    if (e.key === 'Escape')    { onClose(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setCursor(c => Math.min(c + 1, results.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setCursor(c => Math.max(c - 1, 0)) }
    if (e.key === 'Enter' && results[cursor]) pick(results[cursor])
  }

  const STATUS_DOT = {
    'in-progress': '#c8a46e',
    'not-started': '#6b6358',
    'on-hold':     '#ca8a04',
    shipped:       '#16a34a',
  }

  const resultsList = (
    <>
      {results.length === 0 ? (
        <p className="font-mono text-[10px] text-ash-700 px-4 py-3">No projects found</p>
      ) : (
        results.map((p, i) => (
          <button
            key={p.id}
            onClick={() => pick(p)}
            onMouseEnter={() => setCursor(i)}
            className="w-full flex items-center gap-3 px-4 py-3 border-b border-forge-800/60 last:border-0 transition-colors text-left"
            style={{ background: cursor === i ? 'rgba(200,164,110,0.07)' : 'transparent', minHeight: 44 }}
          >
            <span className="text-base leading-none shrink-0">{p.emoji}</span>
            <div className="flex-1 min-w-0">
              <p className="font-sans text-sm text-ash-200 truncate">{p.name}</p>
              <p className="font-mono text-[9px] text-ash-700">{p.category}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: STATUS_DOT[p.status] ?? '#6b6358' }} />
              <span className="font-mono text-[9px] text-ash-600">{p.progress}%</span>
            </div>
          </button>
        ))
      )}
    </>
  )

  if (isMobile) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col" style={{ background: '#141210' }}>
        <div className="flex items-center gap-2.5 px-3 border-b border-forge-800 shrink-0" style={{ height: 52 }}>
          <button onClick={onClose} className="text-ash-500 shrink-0 p-1.5" aria-label="Close">
            <ArrowLeft size={18} />
          </button>
          <Search size={13} className="text-ash-600 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={onKey}
            placeholder="Jump to project…"
            className="flex-1 font-sans text-[15px] text-ash-200 bg-transparent focus:outline-none placeholder-ash-700"
          />
        </div>
        <div className="flex-1 overflow-y-auto">{resultsList}</div>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center"
      style={{ background: 'rgba(0,0,0,0.65)', paddingTop: '18vh' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm border border-forge-600/70 overflow-hidden"
        style={{ background: '#141210', boxShadow: '0 24px 60px rgba(0,0,0,0.7)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-forge-800">
          <Search size={12} className="text-ash-600 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={onKey}
            placeholder="Jump to project…"
            className="flex-1 font-mono text-sm text-ash-200 bg-transparent focus:outline-none placeholder-ash-700"
          />
          <span className="font-mono text-[9px] text-ash-700 border border-forge-700/60 px-1.5 py-0.5">ESC</span>
        </div>
        {resultsList}
        <div className="px-4 py-1.5 border-t border-forge-800">
          <span className="font-mono text-[8px] text-ash-800">↑↓ navigate · Enter select · Esc dismiss</span>
        </div>
      </div>
    </div>
  )
}

// ── Bottom tab bar (mobile only) ──────────────────────────────────
function BottomTabBar({ activeTab, onTabChange, onMoreClick, moreActive }) {
  return (
    <nav
      className="sm:hidden fixed bottom-0 left-0 right-0 z-30 flex items-stretch border-t border-forge-700/60"
      style={{
        background: 'rgba(13,11,10,0.98)',
        backdropFilter: 'blur(8px)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {BOTTOM_TABS.map(tab => {
        const Icon = tab.icon
        const active = activeTab === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors"
            style={{ color: active ? '#c8a46e' : '#5a544c', height: 54 }}
          >
            <Icon size={19} strokeWidth={active ? 2.25 : 1.75} />
            <span className="font-mono text-[9px] tracking-wide">{tab.label}</span>
          </button>
        )
      })}
      <button
        onClick={onMoreClick}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors"
        style={{ color: moreActive ? '#c8a46e' : '#5a544c', height: 54 }}
      >
        <MoreHorizontal size={19} strokeWidth={moreActive ? 2.25 : 1.75} />
        <span className="font-mono text-[9px] tracking-wide">More</span>
      </button>
    </nav>
  )
}

// ── "More" bottom sheet — overflow tabs on mobile ─────────────────
function MoreSheet({ activeTab, onSelect, onClose }) {
  return (
    <div className="sm:hidden fixed inset-0 z-40" onClick={onClose}>
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.6)' }} />
      <div
        className="absolute left-0 right-0 bottom-0 border-t border-forge-700/60 animate-slide-up"
        style={{ background: '#141210', paddingBottom: 'calc(12px + env(safe-area-inset-bottom, 0px))' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="w-9 h-1 rounded-full" style={{ background: '#2a2520' }} />
        </div>
        <p className="font-mono text-[9px] tracking-[0.2em] text-ash-700 px-5 pt-1 pb-1.5">MORE</p>
        {MORE_TABS.map(tab => {
          const Icon = tab.icon
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => { onSelect(tab.id); onClose() }}
              className="w-full flex items-center gap-3 px-5"
              style={{ color: active ? '#c8a46e' : '#a89f96', minHeight: 48 }}
            >
              <Icon size={17} />
              <span className="font-sans text-[15px]">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

// ── HomeView ───────────────────────────────────────────────────────
function HomeView({ projects, logs, streak, todos }) {
  const [loaded, setLoaded] = useState(false)
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 60); return () => clearTimeout(t) }, [])
  const reveal = (delay) => ({
    opacity:   loaded ? 1 : 0,
    transform: loaded ? 'translateY(0)' : 'translateY(12px)',
    transition: `opacity 0.5s ease ${delay}s, transform 0.5s ease ${delay}s`,
  })

  const now        = new Date()
  const dateStr    = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const avgProgress= Math.round(projects.reduce((s, p) => s + p.progress, 0) / (projects.length || 1))
  const loggedToday= logs.some(l => l.date === now.toISOString().slice(0, 10))
  const openTasks  = todos.filter(t => !t.done)
  const recentTasks= openTasks.slice(0, 4)
  const lastLog    = logs[0] ?? null

  return (
    <div className="max-w-xl">
      <div style={reveal(0)} className="mb-5">
        <h1 className="font-serif leading-tight mb-1" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)' }}>
          {getGreeting()} <span className="italic text-ember-400">Jojo.</span>
        </h1>
        <p className="font-mono text-[10px] text-ash-700">{dateStr}</p>
      </div>

      <div style={reveal(0.1)} className="grid grid-cols-4 gap-2 mb-4">
        {[
          { label: 'OPEN',   value: openTasks.length > 0 ? openTasks.length : '—' },
          { label: 'AVG',    value: `${avgProgress}%` },
          { label: 'STREAK', value: streak > 0 ? `${streak}d` : '—' },
          { label: 'TODAY',  value: loggedToday ? '✓' : '—' },
        ].map(stat => (
          <div key={stat.label} className="border border-forge-700/60 px-3 py-2" style={{ background: '#141210' }}>
            <div className="font-mono text-base text-ember-300 leading-none mb-0.5">{stat.value}</div>
            <div className="font-mono text-[9px] text-ash-700 tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      {recentTasks.length > 0 && (
        <div style={{ ...reveal(0.15), background: '#141210' }} className="border border-forge-700/60 p-3 mb-3">
          <h3 className="font-mono text-[9px] tracking-[0.2em] text-ash-600 mb-2">
            OPEN TASKS{openTasks.length > 4 ? ` (${openTasks.length})` : ''}
          </h3>
          <ul className="space-y-1.5">
            {recentTasks.map(t => (
              <li key={t.id} className="flex items-start gap-2">
                <div className="w-2.5 h-2.5 border border-ash-600/50 shrink-0 mt-0.5 rounded-sm" />
                <span className="font-sans text-xs text-ash-400 leading-snug">{t.title}</span>
              </li>
            ))}
          </ul>
          {openTasks.length > 4 && (
            <p className="font-mono text-[9px] text-ash-700 mt-1.5">+{openTasks.length - 4} more in TASKS tab</p>
          )}
        </div>
      )}

      {lastLog && (
        <div style={{ ...reveal(0.18), background: '#141210' }} className="border border-forge-700/40 p-3 mb-3">
          <h3 className="font-mono text-[9px] tracking-[0.2em] text-ash-600 mb-1.5">LAST SESSION</h3>
          <p className="font-mono text-[9px] text-ash-700 mb-1">{lastLog.date}</p>
          <p className="font-sans text-xs text-ash-400 leading-relaxed line-clamp-2">{lastLog.did}</p>
          {lastLog.next && <p className="font-mono text-[10px] text-ember-600/60 mt-1.5">→ {lastLog.next}</p>}
        </div>
      )}

      <div style={{ ...reveal(0.18), background: '#141210' }} className="border border-forge-700/60 p-3">
        <h2 className="font-mono text-[9px] tracking-[0.25em] text-ash-600 mb-3">BUILD PROGRESS</h2>
        <div className="space-y-2">
          {PHASES.map(phase => (
            <div key={phase.num} className="flex items-center gap-2.5">
              <div className="w-3.5 shrink-0">
                {phase.done
                  ? <CheckCircle2 size={11} className="text-ember-500" />
                  : <Circle       size={11} className="text-forge-600" />}
              </div>
              <span className="font-mono text-[9px] text-ash-700 w-5 shrink-0">P{phase.num}</span>
              <div className="flex-1 h-px bg-forge-800 relative overflow-hidden">
                {phase.done && <div className="absolute inset-0 bg-ember-600/40" />}
              </div>
              <span className={`font-mono text-[9px] ${phase.done ? 'text-ember-400' : 'text-ash-600'}`}>
                {phase.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── CommandCenter ──────────────────────────────────────────────────
export default function CommandCenter({ onLogout }) {
  const [activeTab,     setActiveTab]     = useState('home')
  const [quickSwitcher, setQuickSwitcher] = useState(false)
  const [jumpToId,      setJumpToId]      = useState(null)
  const [moreSheetOpen, setMoreSheetOpen] = useState(false)
  const isMobile = useIsMobile(640)

  const { projects, updateProject, setProjectsOrder } = useProjects()
  const { logs, addLog, deleteLog, streak } = useLogs()
  const { tasks, addTask, updateTask, moveTask, deleteTask } = useTasks()
  const { todos, addTodo, toggleTodo, updateTodo, deleteTodo, clearDone } = useTodos()
  const { items: growItems, addItem: addGrow, updateItem: updateGrow, deleteItem: deleteGrow } = useGrow()

  const now     = new Date()
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const moreActive = MORE_TABS.some(t => t.id === activeTab)

  // Cmd+K global shortcut (desktop keyboards)
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setQuickSwitcher(s => !s)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function handleQuickSelect(project) {
    setJumpToId(project.id)
    setActiveTab('projects')
    setTimeout(() => setJumpToId(null), 300)
  }

  function handleTabChange(id) {
    setActiveTab(id)
    setMoreSheetOpen(false)
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0d0b0a' }}>

      {/* ── Quick Switcher overlay ── */}
      {quickSwitcher && (
        <QuickSwitcher
          projects={projects}
          onSelect={handleQuickSelect}
          onClose={() => setQuickSwitcher(false)}
          isMobile={isMobile}
        />
      )}

      {/* ── More sheet (mobile) ── */}
      {moreSheetOpen && (
        <MoreSheet
          activeTab={activeTab}
          onSelect={handleTabChange}
          onClose={() => setMoreSheetOpen(false)}
        />
      )}

      {/* ── Top bar ── */}
      <header
        className="border-b border-forge-700/60 px-4 h-9 flex items-center justify-between shrink-0 sticky top-0 z-30 relative overflow-hidden"
        style={{ background: 'rgba(10,9,8,0.98)', backdropFilter: 'blur(8px)' }}
      >
        <StarField count={40} className="opacity-70" />
        <div className="relative z-10 flex items-center gap-3">
          <Zap size={11} className="text-ember-500 drop-shadow-[0_0_6px_rgba(200,164,110,0.8)]" />
          <span className="font-mono text-[10px] tracking-[0.22em] text-ash-500">JOJO / COMMAND CENTER</span>
        </div>
        <div className="relative z-10 flex items-center gap-3">
          {/* Search / quick switcher — reachable on every viewport */}
          <button
            onClick={() => setQuickSwitcher(true)}
            className="flex items-center gap-1.5 font-mono text-[9px] text-ash-700 hover:text-ash-500 transition-colors border border-forge-800 hover:border-forge-600 px-2 py-1"
            aria-label="Search projects"
          >
            <Search size={11} />
            <span className="hidden md:inline">⌘K</span>
          </button>
          <span className="font-mono text-[10px] text-ash-700 hidden md:inline">{dateStr}</span>
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors"
          >
            <LogOut size={10} /><span className="hidden sm:inline">LOGOUT</span>
          </button>
        </div>
      </header>

      {/* ── Top tab nav (sm and above) ── */}
      <nav
        className="hidden sm:flex border-b border-forge-800 px-4 items-center gap-0 shrink-0 sticky z-20 overflow-x-auto"
        style={{ background: 'rgba(13,11,10,0.97)', backdropFilter: 'blur(8px)', top: '2.25rem' }}
      >
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="font-mono text-[9px] tracking-[0.18em] px-3 py-2 transition-colors duration-150 shrink-0 border-b-2"
            style={{
              color:           activeTab === tab.id ? '#c8a46e' : '#4d4740',
              borderBottomColor: activeTab === tab.id ? '#c8a46e' : 'transparent',
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* ── Content ── */}
      <main
        key={activeTab}
        className="flex-1 max-w-6xl mx-auto w-full px-5 py-5 animate-fade-up"
        style={{ paddingBottom: isMobile ? 'calc(70px + env(safe-area-inset-bottom, 0px))' : undefined }}
      >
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
          <ProjectsView projects={projects} onUpdate={updateProject} onReorder={setProjectsOrder} jumpToId={jumpToId} />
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

      {/* ── Bottom tab bar (mobile) ── */}
      <BottomTabBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onMoreClick={() => setMoreSheetOpen(true)}
        moreActive={moreActive}
      />
    </div>
  )
}
