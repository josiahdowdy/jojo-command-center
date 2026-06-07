import useInView from '../hooks/useInView'
import { SKILL_GROUPS } from '../constants/data'

export default function Skills() {
  const [ref, inView] = useInView()

  const reveal = (delay) => ({
    opacity: inView ? 1 : 0,
    transform: inView ? 'translateY(0)' : 'translateY(28px)',
    transition: `opacity 0.75s ease ${delay}s, transform 0.75s ease ${delay}s`,
  })

  return (
    <section id="skills" className="py-32 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div ref={ref} style={reveal(0)} className="mb-16">
          <p className="font-mono text-xs tracking-[0.3em] text-ember-600/60 mb-4">02 /</p>
          <div className="flex items-end gap-6">
            <h2 className="font-serif text-5xl sm:text-6xl text-stone-100 shrink-0">
              Craft &amp; Tools
            </h2>
            <div className="h-px flex-1 bg-forge-700 mb-3 hidden sm:block" />
          </div>
          <p className="font-serif italic text-ash-400 mt-4 text-lg">
            Spanning the digital and the physical.
          </p>
        </div>

        {/* Skill groups */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {SKILL_GROUPS.map((group, gi) => (
            <div key={group.label} style={reveal(0.1 + gi * 0.08)}>
              <h3 className="font-mono text-xs tracking-[0.25em] text-ember-500/65 mb-5 uppercase">
                {group.label}
              </h3>
              <ul className="space-y-3">
                {group.items.map((skill) => (
                  <li key={skill} className="flex items-center gap-3 group cursor-default">
                    <span className="w-1 h-1 rounded-full bg-ember-700 group-hover:bg-ember-500 transition-colors duration-300 shrink-0" />
                    <span className="font-mono text-sm text-ash-400 group-hover:text-ash-200 transition-colors duration-300">
                      {skill}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Decorative bottom border */}
        <div style={reveal(0.5)} className="mt-20 h-px bg-gradient-to-r from-ember-700/20 via-forge-600/40 to-transparent" />
      </div>
    </section>
  )
}
