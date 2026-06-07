import { useMemo } from 'react'
import { Flame, FileText, CheckCircle2, Zap } from 'lucide-react'

// ── Heatmap ────────────────────────────────────────────────────
function buildHeatmap(logs) {
  const counts = {}
  logs.forEach(l => { counts[l.date] = (counts[l.date] || 0) + 1 })

  // 364 days = exactly 52 weeks
  const days = []
  const today = new Date()
  for (let i = 363; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const ds = d.toISOString().slice(0, 10)
    days.push({ date: ds, count: counts[ds] || 0 })
  }
  return days
}

function heatColor(count) {
  if (count === 0) return '#2a2520'
  if (count === 1) return '#7a5428'
  if (count === 2) return '#b8864e'
  return '#c8a46e'
}

// cell = 11px, gap = 2px → each column = 13px
const CELL = 11
const GAP  = 2
const COL_W = CELL + GAP

function Heatmap({ days }) {
  const months = useMemo(() => {
    const seen = {}
    const labels = []
    days.forEach((day, i) => {
      const m   = day.date.slice(0, 7)
      const col = Math.floor(i / 7)
      if (!seen[m]) {
        seen[m] = true
        labels.push({
          left:  col * COL_W,
          label: new Date(day.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'short' }),
        })
      }
    })
    return labels
  }, [days])

  const gridW = Math.ceil(days.length / 7) * COL_W

  return (
    <div className="overflow-x-auto">
      {/* Month labels — absolutely positioned over the grid */}
      <div className="relative mb-1" style={{ width: gridW, height: 14 }}>
        {months.map((m, i) => (
          <span
            key={i}
            className="absolute font-mono text-[9px] text-ash-700"
            style={{ left: m.left }}
          >
            {m.label}
          </span>
        ))}
      </div>

      {/* Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateRows: `repeat(7, ${CELL}px)`,
          gridAutoColumns: `${CELL}px`,
          gridAutoFlow: 'column',
          gap: `${GAP}px`,
          width: gridW,
        }}
      >
        {days.map(day => (
          <div
            key={day.date}
            title={`${day.date}: ${day.count} log${day.count !== 1 ? 's' : ''}`}
            style={{ background: heatColor(day.count), borderRadius: 2 }}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-2">
        <span className="font-mono text-[9px] text-ash-700">Less</span>
        {[0, 1, 2, 3].map(n => (
          <div key={n} style={{ width: CELL, height: CELL, background: heatColor(n), borderRadius: 2 }} />
        ))}
        <span className="font-mono text-[9px] text-ash-700">More</span>
      </div>
    </div>
  )
}

// ── Weekly bar chart ───────────────────────────────────────────
function WeeklyChart({ logs }) {
  const weeks = useMemo(() => {
    const today = new Date()
    const result = []
    for (let w = 11; w >= 0; w--) {
      const weekDays = []
      for (let d = 6; d >= 0; d--) {
        const day = new Date(today)
        day.setDate(today.getDate() - (w * 7 + d))
        weekDays.push(day.toISOString().slice(0, 10))
      }
      const count = logs.filter(l => weekDays.includes(l.date)).length
      const label = new Date(weekDays[6] + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      result.push({ label, count })
    }
    return result
  }, [logs])

  const max = Math.max(...weeks.map(w => w.count), 1)

  return (
    <div>
      <div className="flex items-end gap-1 h-20">
        {weeks.map((w, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
            <div
              className="w-full transition-all duration-500"
              style={{
                height: `${Math.round((w.count / max) * 64)}px`,
                background: w.count > 0 ? '#b8864e' : '#2a2520',
                minHeight: 2,
              }}
              title={`${w.label}: ${w.count} logs`}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-1 mt-1">
        {weeks.map((w, i) => (
          <div key={i} className="flex-1 text-center">
            <span className="font-mono text-[8px] text-ash-700 leading-none">{w.count || ''}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Project progress bars ───────────────────────────────────────
function ProjectBars({ projects }) {
  const sorted = [...projects].sort((a, b) => b.progress - a.progress)
  return (
    <div className="space-y-3">
      {sorted.map(p => (
        <div key={p.id} className="flex items-center gap-3">
          <span className="text-sm leading-none w-5 shrink-0">{p.emoji}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-[10px] text-ash-500 truncate">{p.name}</span>
              <span className="font-mono text-[10px] text-ember-400 shrink-0 ml-2">{p.progress}%</span>
            </div>
            <div className="h-0.5 bg-forge-700 overflow-hidden">
              <div
                className="h-full bg-ember-600/70 transition-all duration-700"
                style={{ width: `${p.progress}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Stat card ──────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="border border-forge-700/60 p-4" style={{ background: '#141210' }}>
      <Icon size={13} className="text-ash-600 mb-3" />
      <div className="font-mono text-2xl text-ember-300 mb-1 leading-none">{value}</div>
      <div className="font-mono text-[10px] text-ash-500 tracking-wider">{label}</div>
      {sub && <div className="font-mono text-[9px] text-ash-700 mt-0.5">{sub}</div>}
    </div>
  )
}

// ── Main ───────────────────────────────────────────────────────
export default function StatsView({ projects, logs, tasks }) {
  const heatDays = useMemo(() => buildHeatmap(logs), [logs])
  const streak = useMemo(() => {
    const dateSet = new Set(logs.map(l => l.date))
    let count = 0
    const d = new Date()
    while (true) {
      const ds = d.toISOString().slice(0, 10)
      if (dateSet.has(ds)) { count++; d.setDate(d.getDate() - 1) } else break
    }
    return count
  }, [logs])

  // Most active project
  const projectLogCounts = useMemo(() => {
    const counts = {}
    logs.forEach(l => { if (l.projectId) counts[l.projectId] = (counts[l.projectId] || 0) + 1 })
    return counts
  }, [logs])
  const topProjectId = Object.entries(projectLogCounts).sort(([, a], [, b]) => b - a)[0]?.[0]
  const topProject = projects.find(p => p.id === topProjectId)

  const avgProgress = Math.round(projects.reduce((s, p) => s + p.progress, 0) / projects.length)
  const doneTasks = tasks?.filter(t => t.column === 'done').length ?? 0

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-mono text-xs tracking-[0.25em] text-ash-500 mb-1">STATS</h2>
        <p className="font-mono text-[10px] text-ash-700">Activity across all projects</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatCard icon={FileText} label="TOTAL LOGS" value={logs.length} />
        <StatCard icon={Flame} label="DAY STREAK" value={streak} sub={streak > 0 ? 'keep going' : 'log today!'} />
        <StatCard icon={Zap} label="AVG PROGRESS" value={`${avgProgress}%`} sub="across all projects" />
        <StatCard icon={CheckCircle2} label="TASKS DONE" value={doneTasks} />
      </div>

      {/* Heatmap */}
      <div className="border border-forge-700/60 p-5 mb-6" style={{ background: '#141210' }}>
        <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-4">ACTIVITY — LAST 52 WEEKS</h3>
        <Heatmap days={heatDays} />
        {topProject && (
          <p className="font-mono text-[10px] text-ash-700 mt-4">
            Most logged: <span className="text-ash-500">{topProject.emoji} {topProject.name}</span>
            <span className="text-ash-700"> ({projectLogCounts[topProjectId]} entries)</span>
          </p>
        )}
      </div>

      {/* Bottom row: weekly chart + project bars */}
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="border border-forge-700/60 p-5" style={{ background: '#141210' }}>
          <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-4">LOGS PER WEEK — LAST 12</h3>
          <WeeklyChart logs={logs} />
        </div>
        <div className="border border-forge-700/60 p-5" style={{ background: '#141210' }}>
          <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-4">PROJECT PROGRESS</h3>
          <ProjectBars projects={projects} />
        </div>
      </div>
    </div>
  )
}
