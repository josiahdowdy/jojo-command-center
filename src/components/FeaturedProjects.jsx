import useInView from '../hooks/useInView'
import { PROJECTS, STATUS_MAP } from '../constants/data'

export default function FeaturedProjects() {
  const [ref, inView] = useInView()
  const publicProjects = PROJECTS.filter((p) => p.isPublic)

  const reveal = (delay) => ({
    opacity: inView ? 1 : 0,
    transform: inView ? 'translateX(0)' : 'translateX(-18px)',
    transition: `opacity 0.8s ease ${delay}s, transform 0.8s ease ${delay}s`,
  })

  return (
    <section id="projects" className="py-32 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div ref={ref} style={reveal(0)} className="mb-16">
          <p className="font-mono text-xs tracking-[0.3em] text-ember-600/60 mb-4">03 /</p>
          <div className="flex items-end gap-6">
            <h2 className="font-serif text-5xl sm:text-6xl text-stone-100 shrink-0">
              Selected Work
            </h2>
            <div className="h-px flex-1 bg-forge-700 mb-3 hidden sm:block" />
          </div>
          <p className="font-serif italic text-ash-400 mt-4 text-lg">
            Projects alive and in motion.
          </p>
        </div>

        {/* Project list — editorial style */}
        <div>
          {publicProjects.map((project, i) => {
            const status = STATUS_MAP[project.status] ?? STATUS_MAP['not-started']
            return (
              <div
                key={project.id}
                style={reveal(0.08 + i * 0.07)}
              >
                <div className="group py-8 border-b border-forge-700/50 hover:border-ember-700/40 transition-colors duration-300 cursor-default">
                  <div className="flex gap-5 sm:gap-8 items-start">
                    {/* Index number */}
                    <span className="font-mono text-xs text-ember-700/50 group-hover:text-ember-600/80 transition-colors duration-300 shrink-0 mt-1.5 w-5">
                      {String(i + 1).padStart(2, '0')}
                    </span>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                        {/* Project name + emoji */}
                        <h3 className="font-serif text-2xl sm:text-3xl text-stone-300 group-hover:text-stone-100 transition-colors duration-300 flex items-baseline gap-3">
                          <span className="text-xl sm:text-2xl">{project.emoji}</span>
                          <span>{project.name}</span>
                        </h3>

                        {/* Status badge */}
                        <div className="flex items-center gap-2 shrink-0 mt-1">
                          <span className={`w-1.5 h-1.5 rounded-full ${status.dot} shrink-0`} />
                          <span className={`font-mono text-xs ${status.text}`}>
                            {status.label}
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-ash-400 text-sm sm:text-base leading-relaxed mb-4 max-w-2xl">
                        {project.description}
                      </p>

                      {/* Category tag */}
                      <span className="font-mono text-xs text-ash-600 border border-forge-600/70 px-2.5 py-1 group-hover:border-ember-700/40 group-hover:text-ash-500 transition-colors duration-300">
                        {project.category}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
