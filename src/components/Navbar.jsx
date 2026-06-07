import { useEffect, useState } from 'react'
import { Lock } from 'lucide-react'

export default function Navbar({ onLoginClick }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-40 transition-all duration-500"
      style={{
        background: scrolled ? 'rgba(13, 11, 10, 0.96)' : 'transparent',
        backdropFilter: scrolled ? 'blur(10px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(42, 37, 32, 0.6)' : '1px solid transparent',
      }}
    >
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        {/* Wordmark */}
        <a
          href="#home"
          className="flex items-center gap-2.5 group"
          aria-label="Jojo — home"
        >
          <span
            className="text-ember-500 transition-all duration-300 group-hover:drop-shadow-[0_0_8px_rgba(200,164,110,0.8)]"
            style={{ fontSize: '1rem' }}
          >
            ⚡
          </span>
          <span className="font-mono text-sm tracking-[0.25em] text-ash-300 group-hover:text-ash-200 transition-colors">
            JOJO
          </span>
        </a>

        {/* Right side */}
        <div className="flex items-center gap-6">
          {/* Tagline — desktop only */}
          <span className="hidden sm:block font-serif italic text-sm text-ash-600">
            Divine Electrician
          </span>

          {/* Hidden lock — command center entry */}
          <button
            onClick={onLoginClick}
            title="Command Center"
            aria-label="Enter command center"
            className="flex items-center justify-center w-7 h-7 text-ash-700 hover:text-ember-500 transition-all duration-300 hover:drop-shadow-[0_0_6px_rgba(200,164,110,0.5)] group"
          >
            <Lock
              size={13}
              className="group-hover:scale-110 transition-transform duration-200"
            />
          </button>
        </div>
      </div>
    </nav>
  )
}
