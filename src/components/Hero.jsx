import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Hero() {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80)
    return () => clearTimeout(t)
  }, [])

  const reveal = (delay) => ({
    opacity: loaded ? 1 : 0,
    transform: loaded ? 'translateY(0)' : 'translateY(22px)',
    transition: `opacity 1s ease ${delay}s, transform 1s ease ${delay}s`,
  })

  return (
    <section
      id="home"
      className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden"
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(184,134,78,0.07) 0%, rgba(200,164,110,0.02) 40%, transparent 70%)',
          }}
        />
      </div>

      {/* Decorative vertical rule — desktop only */}
      <div
        className="absolute right-12 top-1/4 bottom-1/4 w-px hidden lg:block pointer-events-none"
        style={reveal(0.1)}
        aria-hidden="true"
      >
        <div className="h-full w-full bg-gradient-to-b from-transparent via-ember-700/20 to-transparent" />
      </div>
      <div
        className="absolute left-12 top-1/3 bottom-1/3 w-px hidden lg:block pointer-events-none"
        style={reveal(0.15)}
        aria-hidden="true"
      >
        <div className="h-full w-full bg-gradient-to-b from-transparent via-forge-600/40 to-transparent" />
      </div>

      {/* Main content */}
      <div className="relative text-center max-w-5xl mx-auto w-full">

        {/* Eyebrow */}
        <div style={reveal(0)} className="mb-10">
          <span className="font-mono text-xs tracking-[0.35em] text-ember-600/70 uppercase">
            ⚡ &nbsp; Portfolio &nbsp; ⚡
          </span>
        </div>

        {/* Name */}
        <h1
          style={{
            ...reveal(0.15),
            fontSize: 'clamp(5.5rem, 18vw, 14rem)',
            lineHeight: '0.88',
            letterSpacing: '-0.03em',
          }}
          className="font-serif font-black text-stone-100 text-glow-amber leading-none select-none"
        >
          JOJO
        </h1>

        {/* Divider */}
        <div style={reveal(0.45)} className="flex items-center justify-center gap-5 my-9">
          <div className="h-px w-28 sm:w-44 bg-gradient-to-r from-transparent to-ember-600/50" />
          <span className="text-ember-500/70 text-xs">◆</span>
          <div className="h-px w-28 sm:w-44 bg-gradient-to-l from-transparent to-ember-600/50" />
        </div>

        {/* Title */}
        <div style={reveal(0.55)} className="mb-6">
          <p className="font-mono text-sm sm:text-base tracking-[0.4em] text-ash-300 uppercase">
            Divine&nbsp;&nbsp;Electrician
          </p>
        </div>

        {/* Tagline */}
        <p
          style={reveal(0.7)}
          className="font-serif italic text-lg sm:text-xl text-ash-400 mb-14 max-w-md mx-auto leading-relaxed"
        >
          "Built on voltage. Designed with intent."
        </p>

        {/* CTAs */}
        <div style={reveal(0.88)} className="flex gap-4 justify-center flex-wrap">
          <a
            href="#projects"
            className="px-7 py-3 font-mono text-xs tracking-[0.2em] border border-ember-600/45 text-ember-400 hover:bg-ember-600/10 hover:border-ember-500/65 transition-all duration-300"
          >
            VIEW WORK
          </a>
          <a
            href="#connect"
            className="px-7 py-3 font-mono text-xs tracking-[0.2em] text-ash-400 hover:text-ash-200 border border-forge-600 hover:border-ash-600 transition-all duration-300"
          >
            CONNECT
          </a>
        </div>
      </div>

      {/* Scroll cue */}
      <div
        style={reveal(1.15)}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ash-700"
        aria-hidden="true"
      >
        <span className="font-mono text-[10px] tracking-[0.3em]">SCROLL</span>
        <ChevronDown size={14} className="animate-bounce text-ember-600/50" />
      </div>
    </section>
  )
}
