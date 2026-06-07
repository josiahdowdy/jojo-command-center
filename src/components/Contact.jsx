import { Mail, Github, ArrowUpRight } from 'lucide-react'
import useInView from '../hooks/useInView'

const LINKS = [
  {
    icon: Github,
    label: 'GitHub',
    sub: 'github.com/jojo',
    href: 'https://github.com/jojo',
    external: true,
  },
  {
    icon: Mail,
    label: 'Email',
    sub: 'josiahdowdy@proton.me',
    href: 'mailto:josiahdowdy@proton.me',
    external: false,
  },
]

export default function Contact() {
  const [ref, inView] = useInView()

  const reveal = (delay) => ({
    opacity: inView ? 1 : 0,
    transform: inView ? 'translateY(0)' : 'translateY(20px)',
    transition: `opacity 0.75s ease ${delay}s, transform 0.75s ease ${delay}s`,
  })

  return (
    <section id="connect" className="py-32 px-6">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <div ref={ref}>
          <div style={reveal(0)} className="mb-4">
            <p className="font-mono text-xs tracking-[0.3em] text-ember-600/60 mb-4">04 /</p>
            <div className="flex items-end gap-6">
              <h2 className="font-serif text-5xl sm:text-6xl text-stone-100 shrink-0">
                Let's Connect
              </h2>
              <div className="h-px flex-1 bg-forge-700 mb-3 hidden sm:block" />
            </div>
          </div>

          <p style={reveal(0.15)} className="font-serif italic text-ash-400 text-lg mb-16">
            Always open to good conversations.
          </p>
        </div>

        {/* Links */}
        <div className="space-y-0 max-w-sm">
          {LINKS.map(({ icon: Icon, label, sub, href, external }, i) => (
            <a
              key={label}
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              style={reveal(0.1 + i * 0.12)}
              className="flex items-center justify-between group py-7 border-b border-forge-700/60 hover:border-ember-700/40 transition-colors duration-300"
            >
              <div className="flex items-center gap-5">
                <div className="w-9 h-9 border border-forge-600/70 flex items-center justify-center group-hover:border-ember-700/50 transition-colors duration-300">
                  <Icon size={15} className="text-ash-500 group-hover:text-ember-500 transition-colors duration-300" />
                </div>
                <div>
                  <p className="font-serif text-xl text-stone-300 group-hover:text-stone-100 transition-colors duration-300">
                    {label}
                  </p>
                  <p className="font-mono text-xs text-ash-600 mt-0.5">{sub}</p>
                </div>
              </div>
              <ArrowUpRight
                size={15}
                className="text-ash-700 group-hover:text-ember-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300"
              />
            </a>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-28 pt-8 border-t border-forge-800">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <span className="font-mono text-xs text-ash-700 tracking-wider">
              © {new Date().getFullYear()} JOJO — DIVINE ELECTRICIAN
            </span>
            <span className="font-mono text-xs text-ash-700 tracking-wider">
              BUILT WITH INTENT ⚡
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
