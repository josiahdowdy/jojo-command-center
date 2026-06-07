import { useState, useEffect, useRef } from 'react'
import { Lock, X, Eye, EyeOff } from 'lucide-react'

export default function LoginModal({ onClose, onLogin }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [shake, setShake] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  const handleSubmit = (e) => {
    e.preventDefault()
    const success = onLogin(password)
    if (!success) {
      setError(true)
      setShake(true)
      setPassword('')
      setTimeout(() => setShake(false), 550)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(10, 9, 8, 0.88)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-sm border border-forge-700 ${shake ? 'animate-shake' : ''}`}
        style={{ background: '#141210' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top accent line */}
        <div className="h-px bg-gradient-to-r from-transparent via-ember-600/60 to-transparent" />

        <div className="p-8">
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 text-ash-600 hover:text-ash-300 transition-colors"
            aria-label="Close"
          >
            <X size={15} />
          </button>

          {/* Icon + header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 border border-ember-600/25 mb-5"
              style={{ background: 'rgba(200,164,110,0.04)' }}>
              <Lock size={18} className="text-ember-500" />
            </div>
            <h2 className="font-serif text-2xl text-stone-100 mb-1.5">Command Center</h2>
            <p className="font-mono text-xs tracking-[0.25em] text-ash-500">
              RESTRICTED ACCESS
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate>
            <div className="relative mb-3">
              <input
                ref={inputRef}
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setError(false)
                }}
                placeholder="Enter passphrase"
                className="w-full px-4 py-3 pr-10 font-mono text-sm bg-forge-900 border border-forge-600 text-stone-200 placeholder-ash-700 focus:outline-none focus:border-ember-600/60 transition-colors"
                style={{
                  borderColor: error ? 'rgba(239,68,68,0.45)' : undefined,
                }}
              />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ash-600 hover:text-ash-300 transition-colors"
              >
                {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
            </div>

            {error && (
              <p className="font-mono text-xs text-red-400/75 tracking-wider mb-3">
                — ACCESS DENIED
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3 font-mono text-sm tracking-[0.2em] border border-ember-600/35 text-ember-400 hover:bg-ember-600/10 hover:border-ember-500/50 transition-all duration-300"
              style={{ background: 'rgba(200,164,110,0.04)' }}
            >
              AUTHENTICATE →
            </button>
          </form>
        </div>

        {/* Bottom accent line */}
        <div className="h-px bg-gradient-to-r from-transparent via-forge-600/40 to-transparent" />
      </div>
    </div>
  )
}
