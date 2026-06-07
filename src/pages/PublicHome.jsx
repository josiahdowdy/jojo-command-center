import { useState } from 'react'
import { Github, Mail } from 'lucide-react'
import { useProjects } from '../hooks/useProjects'
import ProjectModal from '../components/ProjectModal'

const STATUS_CFG = {
  'in-progress': { dot: '#c8a46e', label: 'In Progress' },
  'not-started': { dot: '#6b6358', label: 'Not Started' },
  'on-hold':     { dot: '#ca8a04', label: 'On Hold' },
  shipped:       { dot: '#16a34a', label: 'Shipped' },
}

// ── Circular SVG progress ring ──────────────────────────────
function ProgressRing({ value, size = 72 }) {
  const stroke = 4
  const r = (size - stroke * 2) / 2
  const cx = size / 2
  const cy = size / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(value, 100) / 100) * circ
  const fontSize = Math.round(size * 0.19)

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label={`${value}% complete`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2a2520" strokeWidth={stroke} />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none" stroke="#c8a46e" strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: 'stroke-dashoffset 1.2s ease' }}
        />
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
          fill="#e8c87a" fontSize={fontSize}
          fontFamily="JetBrains Mono, monospace" fontWeight="500"
        >
          {value}%
        </text>
      </svg>
      <span className="font-mono text-[9px] tracking-widest text-ash-600 uppercase">
        Complete
      </span>
    </div>
  )
}

// ── Project card ─────────────────────────────────────────────
function ProjectCard({ project, onClick }) {
  const s = STATUS_CFG[project.status] ?? STATUS_CFG['not-started']
  const steps = project.nextSteps ?? []

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && onClick()}
      aria-label={`View ${project.name}`}
      className="group relative flex flex-col border border-forge-700/50 hover:border-ember-600/40 transition-all duration-300 cursor-pointer h-full focus:outline-none focus:border-ember-500/60"
      style={{ background: '#141210' }}
    >
      {/* Amber left accent on hover */}
      <div className="absolute left-0 inset-y-0 w-0.5 bg-ember-600 opacity-0 group-hover:opacity-60 transition-opacity duration-300" />

      <div className="flex flex-col gap-3 p-4 flex-1">
        {/* Header: emoji + name */}
        <div>
          <div className="flex items-start justify-between gap-2 mb-2">
            <span className="text-2xl leading-none">{project.emoji}</span>
            <span
              className="font-mono text-[9px] tracking-wider flex items-center gap-1 shrink-0"
              style={{ color: s.dot }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
              {s.label}
            </span>
          </div>
          {project.url ? (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="block font-serif text-lg leading-tight text-ember-300 hover:text-ember-200 underline underline-offset-2 decoration-ember-600/50 transition-colors"
            >
              {project.name}
            </a>
          ) : (
            <h3 className="font-serif text-lg leading-tight text-stone-200 group-hover:text-stone-100 transition-colors">
              {project.name}
            </h3>
          )}
          <span className="font-mono text-[9px] text-ash-700 border border-forge-600/50 px-1.5 py-0.5 mt-1.5 inline-block tracking-wider">
            {project.category}
          </span>
        </div>

        {/* Progress ring */}
        <div className="flex justify-center py-1">
          <ProgressRing value={project.progress} />
        </div>

        {/* Next steps */}
        <div className="flex-1">
          <p className="font-mono text-[9px] tracking-[0.2em] text-ember-600/60 mb-2.5 uppercase">
            Next Steps
          </p>
          <ul className="space-y-1.5">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-ember-700 mt-0.5 shrink-0 text-xs leading-none">—</span>
                <span className="font-sans text-xs text-ash-400 leading-snug">{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────
export default function PublicHome() {
  const { projects } = useProjects()
  const publicProjects = projects.filter(p => p.isPublic)
  const [selected, setSelected] = useState(null)

  return (
    <>
    <div
      className="min-h-screen flex flex-col pt-14 px-4 sm:px-6"
      style={{ background: '#0d0b0a' }}
    >
      <div className="flex-1 max-w-7xl mx-auto w-full flex flex-col py-6 gap-5">

        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-baseline gap-4">
            <h1
              className="font-serif font-black text-stone-100 leading-none text-glow-amber"
              style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', letterSpacing: '-0.02em' }}
            >
              JOJO
            </h1>
            <span className="font-mono text-xs tracking-[0.2em] text-ash-500 hidden sm:block">
              Divine Electrician
            </span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <p className="font-serif italic text-xs text-ash-600 hidden lg:block">
              "Built on voltage. Designed with intent."
            </p>
            <a href="https://github.com/jojo" target="_blank" rel="noopener noreferrer"
               className="font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors flex items-center gap-1">
              <Github size={11} /><span className="hidden sm:inline">GitHub</span>
            </a>
            <a href="mailto:josiahdowdy@proton.me"
               className="font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors flex items-center gap-1">
              <Mail size={11} /><span className="hidden sm:inline">Email</span>
            </a>
          </div>
        </header>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-ember-700/25 via-forge-600/30 to-transparent" />

        {/* Label row */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.25em] text-ash-600">
            ACTIVE PROJECTS — {publicProjects.length}
          </span>
          <span className="font-mono text-[10px] text-ash-700 sm:hidden">← swipe →</span>
        </div>

        {/* ── ONE ROW of project cards ── */}

        {/* Mobile (<768px): horizontal scroll row */}
        <div
          className="flex md:hidden gap-3 overflow-x-auto pb-2"
          style={{ scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }}
        >
          {publicProjects.map(project => (
            <div key={project.id} className="flex-none" style={{ width: '72vw', maxWidth: '280px', scrollSnapAlign: 'start' }}>
              <ProjectCard project={project} onClick={() => setSelected(project)} />
            </div>
          ))}
        </div>

        {/* Desktop (≥768px): 5-column grid — all cards in one row */}
        <div className="hidden md:grid gap-3 flex-1" style={{ gridTemplateColumns: `repeat(${publicProjects.length}, 1fr)` }}>
          {publicProjects.map(project => (
            <ProjectCard key={project.id} project={project} onClick={() => setSelected(project)} />
          ))}
        </div>

        {/* Footer */}
        <footer className="border-t border-forge-800 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {['React', 'JavaScript', 'Node.js', 'Firebase', 'Tailwind CSS', 'Electrical Systems', 'Game Dev'].map(s => (
              <span key={s} className="font-mono text-[9px] text-ash-700 border border-forge-800 px-2 py-0.5 tracking-wide">
                {s}
              </span>
            ))}
          </div>
          <span className="font-mono text-[9px] text-ash-700 tracking-wider shrink-0">
            © 2026 JOJO
          </span>
        </footer>

      </div>
    </div>

    {selected && (
      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    )}
    </>
  )
}
