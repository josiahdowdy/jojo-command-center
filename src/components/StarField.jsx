import { useMemo } from 'react'

function rand(min, max) { return Math.random() * (max - min) + min }

export default function StarField({ count = 70, className = '' }) {
  const stars = useMemo(() => Array.from({ length: count }, (_, i) => ({
    id:       i,
    x:        rand(0, 100),
    y:        rand(0, 100),
    size:     rand(0.6, 2.2),
    dur:      rand(2, 5).toFixed(2),
    delay:    rand(0, 6).toFixed(2),
    driftDur: rand(14, 28).toFixed(0),
    driftDel: rand(0, 10).toFixed(1),
    // warm-white or faint blue tint
    color:    Math.random() > 0.75
      ? `rgba(200,200,255,${rand(0.55,0.9).toFixed(2)})`
      : `rgba(255,252,240,${rand(0.55,0.95).toFixed(2)})`,
  })), [count])

  // 3 shooting stars, staggered delays
  const shooters = useMemo(() => [
    { id: 0, x: rand(5, 30),  y: rand(10, 70), delay: rand(4,  8).toFixed(1),  dur: rand(1.0, 1.6).toFixed(1) },
    { id: 1, x: rand(30, 60), y: rand(5,  60), delay: rand(9,  16).toFixed(1), dur: rand(1.1, 1.8).toFixed(1) },
    { id: 2, x: rand(55, 80), y: rand(15, 75), delay: rand(14, 22).toFixed(1), dur: rand(0.9, 1.4).toFixed(1) },
  ], [])

  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Nebula glow — slow amber pulse */}
      <div
        className="absolute rounded-full"
        style={{
          width: '45%',
          height: '220%',
          left: '30%',
          top: '-60%',
          background: 'radial-gradient(ellipse, rgba(200,164,110,0.10) 0%, rgba(100,60,20,0.06) 45%, transparent 70%)',
          animation: 'nebulaDrift 18s ease-in-out infinite',
        }}
      />
      {/* Secondary nebula — cooler blue hint */}
      <div
        className="absolute rounded-full"
        style={{
          width: '30%',
          height: '180%',
          left: '5%',
          top: '-40%',
          background: 'radial-gradient(ellipse, rgba(100,120,200,0.06) 0%, transparent 65%)',
          animation: 'nebulaDrift 24s 6s ease-in-out infinite reverse',
        }}
      />

      {/* Stars */}
      {stars.map(s => (
        <div
          key={s.id}
          className="absolute rounded-full"
          style={{
            left:      `${s.x}%`,
            top:       `${s.y}%`,
            width:      s.size,
            height:     s.size,
            background: s.color,
            boxShadow:  s.size > 1.6 ? `0 0 ${s.size * 2}px ${s.color}` : 'none',
            '--tw-duration': `${s.dur}s`,
            '--tw-delay':    `${s.delay}s`,
            '--drift-dur':   `${s.driftDur}s`,
            '--drift-delay': `${s.driftDel}s`,
            animation: `twinkle ${s.dur}s ${s.delay}s ease-in-out infinite, starDrift ${s.driftDur}s ${s.driftDel}s ease-in-out infinite`,
          }}
        />
      ))}

      {/* Shooting stars */}
      {shooters.map(s => (
        <div
          key={`shoot-${s.id}`}
          className="absolute"
          style={{
            left:      `${s.x}%`,
            top:       `${s.y}%`,
            width:     55,
            height:    1,
            borderRadius: 1,
            background: 'linear-gradient(to right, rgba(255,252,230,0.95), rgba(200,164,110,0.4), transparent)',
            transform:  'rotate(18deg)',
            transformOrigin: 'left center',
            animation: `shoot ${s.dur}s ${s.delay}s ease-in infinite`,
          }}
        />
      ))}
    </div>
  )
}
