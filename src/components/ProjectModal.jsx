import { useEffect } from 'react'
import { X, CheckCircle2, Circle } from 'lucide-react'

const STATUS_CFG = {
  'in-progress': { dot: '#c8a46e', label: 'In Progress' },
  'not-started': { dot: '#6b6358', label: 'Not Started' },
  'on-hold':     { dot: '#ca8a04', label: 'On Hold' },
  shipped:       { dot: '#16a34a', label: 'Shipped' },
}

const PRIORITY_CFG = {
  low:      { color: '#6b6358', label: 'Low Priority' },
  medium:   { color: '#8a8078', label: 'Medium Priority' },
  high:     { color: '#c8a46e', label: 'High Priority' },
  critical: { color: '#e05353', label: 'Critical' },
}

function LargeRing({ value }) {
  const size = 110
  const stroke = 5
  const r = (size - stroke * 2) / 2
  const cx = size / 2
  const cy = size / 2
  const circ = 2 * Math.PI * r
  const offset = circ - (Math.min(value, 100) / 100) * circ

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#2a2520" strokeWidth={stroke} />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none" stroke="#c8a46e" strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text
          x={cx} y={cy} textAnchor="middle" dominantBaseline="middle"
          fill="#e8c87a" fontSize="22"
          fontFamily="JetBrains Mono, monospace" fontWeight="500"
        >
          {value}%
        </text>
      </svg>
      <span className="font-mono text-[10px] tracking-widest text-ash-500 uppercase">
        Complete
      </span>
    </div>
  )
}

export default function ProjectModal({ project, onClose }) {
  const s = STATUS_CFG[project.status] ?? STATUS_CFG['not-started']
  const p = PRIORITY_CFG[project.priority] ?? PRIORITY_CFG['medium']

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
      style={{ background: 'rgba(10, 9, 8, 0.9)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] flex flex-col border border-forge-700/60"
        style={{ background: '#141210' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Top accent */}
        <div className="h-px shrink-0 bg-gradient-to-r from-transparent via-ember-600/55 to-transparent" />

        {/* Scrollable body */}
        <div className="overflow-y-auto flex-1 p-6 sm:p-8">

          {/* Close */}
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-5 right-5 text-ash-600 hover:text-ash-200 transition-colors"
          >
            <X size={15} />
          </button>

          {/* ── Header ── */}
          <div className="flex items-start gap-4 mb-8 pr-6">
            <span className="text-4xl leading-none shrink-0">{project.emoji}</span>
            <div>
              {project.url ? (
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-serif text-2xl sm:text-3xl text-ember-300 hover:text-ember-200 leading-tight mb-3 inline-flex items-baseline gap-2 underline underline-offset-2 decoration-ember-600/50 transition-colors"
                >
                  {project.name}
                  <span className="text-base text-ember-600/70">↗</span>
                </a>
              ) : (
                <h2 className="font-serif text-2xl sm:text-3xl text-stone-100 leading-tight mb-3">
                  {project.name}
                </h2>
              )}
              <div className="flex items-center flex-wrap gap-3">
                <span className="font-mono text-[10px] tracking-wider text-ash-600 border border-forge-600/50 px-2 py-0.5">
                  {project.category}
                </span>
                <span className="font-mono text-[10px] tracking-wider flex items-center gap-1.5" style={{ color: s.dot }}>
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: s.dot }} />
                  {s.label}
                </span>
                <span className="font-mono text-[10px] tracking-wider" style={{ color: p.color }}>
                  {p.label}
                </span>
              </div>
            </div>
          </div>

          {/* ── Body: 2 columns ── */}
          <div className="grid sm:grid-cols-3 gap-6 sm:gap-10">

            {/* Left (2 cols): description + focus + milestones */}
            <div className="sm:col-span-2 space-y-7">

              <p className="text-ash-400 leading-relaxed text-sm sm:text-base">
                {project.description}
              </p>

              {project.currentFocus && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-ember-600/55 mb-2 uppercase">
                    Current Focus
                  </p>
                  <p className="font-mono text-sm text-ash-300 border-l-2 border-ember-600/35 pl-3 leading-relaxed">
                    {project.currentFocus}
                  </p>
                </div>
              )}

              {project.milestones?.length > 0 && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-ember-600/55 mb-3 uppercase">
                    Milestones
                  </p>
                  <ul className="space-y-2.5">
                    {project.milestones.map(m => (
                      <li key={m.id} className="flex items-start gap-3">
                        {m.done
                          ? <CheckCircle2 size={13} className="text-ember-500 shrink-0 mt-0.5" />
                          : <Circle size={13} className="text-forge-500 shrink-0 mt-0.5" />
                        }
                        <span className={`text-sm leading-snug ${m.done ? 'text-ash-600 line-through' : 'text-ash-400'}`}>
                          {m.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right (1 col): ring + next steps */}
            <div className="space-y-7">
              <div className="flex justify-center">
                <LargeRing value={project.progress} />
              </div>

              {project.nextSteps?.length > 0 && (
                <div>
                  <p className="font-mono text-[10px] tracking-[0.25em] text-ember-600/55 mb-3 uppercase">
                    Next Steps
                  </p>
                  <ul className="space-y-2.5">
                    {project.nextSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-ember-700 shrink-0 text-xs leading-snug mt-0.5">—</span>
                        <span className="text-xs text-ash-400 leading-snug">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Bottom accent */}
        <div className="h-px shrink-0 bg-gradient-to-r from-transparent via-forge-600/25 to-transparent" />
      </div>
    </div>
  )
}
