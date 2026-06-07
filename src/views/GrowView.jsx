import { useState } from 'react'
import { Plus, X, Check, Pencil, ExternalLink, BookOpen, Tv2, Wrench } from 'lucide-react'

// ────────────────────────────────────────────────────────────────
// Static content
// ────────────────────────────────────────────────────────────────
const LEARN_TECHNIQUES = [
  {
    num: '01',
    name: 'Active Recall',
    body: 'Close the editor. Close the book. Write out everything you just learned from memory. Don\'t re-read — test yourself. The struggle to retrieve is what cements knowledge.',
    insight: 'Testing beats studying every time. The effort of retrieval is the learning.',
  },
  {
    num: '02',
    name: 'Spaced Repetition',
    body: 'Don\'t cram. Review material at growing intervals — 1 day, 3 days, 1 week, 1 month. Your brain consolidates during rest, not during study. Use this as a force multiplier.',
    insight: 'A little bit, repeated over time, beats a lot all at once.',
  },
  {
    num: '03',
    name: 'The Feynman Technique',
    body: 'Pick a concept. Explain it in plain language as if you\'re teaching a 10-year-old. When you get stuck or use jargon, you\'ve found the gap. Go back and study that gap specifically.',
    insight: 'If you can\'t explain it simply, you don\'t know it yet.',
  },
  {
    num: '04',
    name: 'Deliberate Practice',
    body: 'Don\'t just build things you\'re already good at. Find the edge of your current skill — the thing that breaks you — and work precisely there. Comfort zone practice is just performance, not growth.',
    insight: 'Purposeful discomfort is the engine of skill. Polish what\'s broken.',
  },
  {
    num: '05',
    name: 'Build to Learn',
    body: 'Don\'t just watch tutorials. Build something real the same day you learn a concept. Application cements theory. Passive consumption feels like learning — it isn\'t. Ship small things constantly.',
    insight: 'You learn code by writing code. Everything else is just preparation.',
  },
  {
    num: '06',
    name: 'Interleaved Practice',
    body: 'Mix different topics and skill areas in a single session instead of drilling one thing for hours. It feels harder and messier, but the confusion forces deeper processing and better long-term retention.',
    insight: 'Blocked practice feels productive. Interleaved practice actually is.',
  },
  {
    num: '07',
    name: 'Sleep on It',
    body: 'Memory consolidation happens during sleep, not during waking hours. After a hard session, rest. The pieces rearrange themselves overnight. Pulling an all-nighter to cram destroys the work you just did.',
    insight: 'Sleep is part of the training. Skipping it sabotages everything before it.',
  },
]

const DISCIPLINE_TECHNIQUES = [
  {
    num: '01',
    name: 'Identity First',
    body: 'Don\'t say "I\'m trying to learn to code." Say "I\'m a developer." Act from that identity every day. Motivation is fleeting — it comes and goes. Identity is sticky. You act according to who you believe you are.',
    insight: 'Every rep is a vote for the person you\'re becoming.',
  },
  {
    num: '02',
    name: 'The 2-Minute Rule',
    body: 'When a habit feels too heavy to start, scale it down to the smallest possible action. "Write for 30 minutes" becomes "open the file." "Work out" becomes "put on shoes." Starting is the habit. The rest follows.',
    insight: 'Showing up is 80% of the battle. Make showing up impossible to skip.',
  },
  {
    num: '03',
    name: 'Habit Stacking',
    body: 'Attach new habits to existing ones. After my morning coffee → 20 minutes of building. After I feed the animals → review what I\'m learning. The existing habit is the anchor. The new habit rides it.',
    insight: 'You don\'t need more willpower. You need a better system with fewer decisions.',
  },
  {
    num: '04',
    name: 'Time Blocking',
    body: 'Schedule your deep work like it\'s a job. Block 6–8am or 9–11pm as untouchable. Don\'t wait for inspiration or a free moment — those never come. Protect the block, defend it from interruptions, execute on it.',
    insight: 'Busy people don\'t find time. They make it.',
  },
  {
    num: '05',
    name: 'Environment Design',
    body: 'Your environment shapes your behavior more than willpower ever will. Phone in another room. One tab open. A dedicated desk or corner. Make the good path easy and the distracted path hard. Your brain follows friction.',
    insight: 'Don\'t rely on discipline to fight a bad environment. Redesign the environment.',
  },
  {
    num: '06',
    name: 'Track Streaks',
    body: 'Mark an X on the calendar every day you do the habit. Don\'t break the chain. The visual record turns discipline into a game. Your logs streak here does this. Use it. A 14-day streak has gravity — you won\'t want to reset it.',
    insight: 'Progress begets progress. Visible progress begets it faster.',
  },
  {
    num: '07',
    name: 'Ship Small, Ship Often',
    body: 'Launch something imperfect before it\'s ready. A working 60% beats a theoretical 100%. Shipping creates momentum, feedback, and proof to yourself that you finish things. Perfectionism is procrastination in disguise.',
    insight: 'Done beats perfect. Shipped beats polished.',
  },
  {
    num: '08',
    name: 'Weekly Review',
    body: 'Every Sunday: 10–15 minutes. What did I actually ship this week? What blocked me? What\'s the one thing to move forward next week? A system you never review is a system that slowly stops working.',
    insight: 'Review is how a system improves. Skip it and you\'re flying blind.',
  },
]

const TOOLS = {
  apps: [
    { name: 'Anki', desc: 'Spaced repetition flashcard system. Free. Used by medical students, language learners, and engineers worldwide. Build a deck for anything.', link: 'https://apps.ankiweb.net' },
    { name: 'Obsidian', desc: 'Local-first knowledge base. Connect ideas, build your second brain. Your notes live on your machine — no subscription, no cloud lock-in.', link: 'https://obsidian.md' },
    { name: 'Excalidraw', desc: 'Virtual whiteboard for thinking through architecture, systems, or anything visual. Hand-drawn feel, low-friction, fast.', link: 'https://excalidraw.com' },
    { name: 'Forest', desc: 'Gamified focus timer. Plant a tree when you start a session. Leave your phone to kill it. Simple. Surprisingly effective.', link: 'https://www.forestapp.cc' },
    { name: 'Linear', desc: 'Modern project/issue tracker built for developers. Fast, keyboard-first, and way less overhead than Jira or Notion for code projects.', link: 'https://linear.app' },
  ],
  books: [
    { name: 'Atomic Habits', author: 'James Clear', desc: 'The definitive guide to habit formation. Identity-based change, systems over goals, environment design. Required reading.' },
    { name: 'Deep Work', author: 'Cal Newport', desc: 'The case for focused, distraction-free work as the competitive skill of the future. Highly practical scheduling strategies.' },
    { name: 'The Pragmatic Programmer', author: 'Hunt & Thomas', desc: 'Timeless software craftsmanship principles. Think about your career and code as a craftsman, not just a coder.' },
    { name: 'A Mind for Numbers', author: 'Barbara Oakley', desc: 'Science-backed techniques for learning hard things. Written for math and science but applies to everything. Covers focused vs. diffuse thinking.' },
    { name: 'Make It Stick', author: 'Brown, Roediger & McDaniel', desc: 'Evidence-based learning science. Why re-reading fails. Why testing works. Why interleaving beats blocked practice.' },
  ],
  channels: [
    { name: 'Fireship', handle: '@Fireship', desc: 'Blazing-fast web dev explainers. 100-second overviews of every framework, tool, and concept you\'ve ever wondered about.', link: 'https://www.youtube.com/@Fireship' },
    { name: 'Theo / t3.gg', handle: '@t3dotgg', desc: 'Opinionated takes on modern full-stack React. TypeScript, Next.js, tRPC. High signal for the ecosystem you\'re already in.', link: 'https://www.youtube.com/@t3dotgg' },
    { name: 'ThePrimeagen', handle: '@ThePrimeagen', desc: 'Terminal efficiency, Neovim, developer mindset. Challenges you to think about how you work, not just what you build.', link: 'https://www.youtube.com/@ThePrimeagen' },
    { name: 'Josh W. Comeau', handle: 'joshwcomeau.com', desc: 'Interactive deep-dives into CSS and React. Best CSS articles on the internet, bar none. Bookmarked, not watched.', link: 'https://www.joshwcomeau.com' },
    { name: 'The Odin Project', handle: 'theodinproject.com', desc: 'Free, structured full-stack curriculum. HTML → CSS → JS → Node → React. Build real projects from day one. No fluff.', link: 'https://www.theodinproject.com' },
  ],
}

// ────────────────────────────────────────────────────────────────
// Sub-components
// ────────────────────────────────────────────────────────────────
function TechniqueCard({ item, accent = '#c8a46e' }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className="border border-forge-700/50 p-5 hover:border-forge-600 transition-colors cursor-pointer group relative overflow-hidden"
      style={{ background: '#141210' }}
      onClick={() => setOpen(o => !o)}
    >
      {/* Faded number */}
      <span className="absolute right-4 top-3 font-mono text-5xl font-bold leading-none select-none pointer-events-none"
        style={{ color: `${accent}10` }}>
        {item.num}
      </span>

      {/* Header */}
      <div className="flex items-start gap-3 mb-3 relative">
        <div className="w-0.5 h-5 shrink-0 mt-0.5" style={{ background: accent }} />
        <h3 className="font-serif text-base text-stone-200 leading-tight flex-1">{item.name}</h3>
        <span className="font-mono text-[9px] shrink-0 mt-0.5" style={{ color: accent }}>
          {open ? '▲' : '▼'}
        </span>
      </div>

      {/* Body (expandable) */}
      {open && (
        <div className="relative pl-3">
          <p className="font-sans text-sm text-ash-400 leading-relaxed mb-3">{item.body}</p>
          <p className="font-sans text-sm italic leading-relaxed border-l-2 pl-3"
            style={{ color: accent, borderColor: `${accent}40` }}>
            "{item.insight}"
          </p>
        </div>
      )}
      {!open && (
        <p className="font-sans text-xs text-ash-600 leading-relaxed line-clamp-2 pl-3">{item.body}</p>
      )}
    </div>
  )
}

function LearnSection() {
  return (
    <div>
      <div className="mb-6">
        <p className="font-mono text-[10px] text-ash-600 leading-relaxed max-w-xl">
          How to actually learn something — not just expose yourself to it.
          Click any card for the full breakdown.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {LEARN_TECHNIQUES.map(t => <TechniqueCard key={t.num} item={t} accent="#c8a46e" />)}
      </div>
    </div>
  )
}

function DisciplineSection() {
  return (
    <div>
      <div className="mb-6">
        <p className="font-mono text-[10px] text-ash-600 leading-relaxed max-w-xl">
          Motivation is unreliable. Systems are not.
          These are the frameworks that make consistency automatic.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {DISCIPLINE_TECHNIQUES.map(t => <TechniqueCard key={t.num} item={t} accent="#b07d3a" />)}
      </div>
    </div>
  )
}

function ToolsSection() {
  return (
    <div className="space-y-8">
      {/* Apps */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Wrench size={12} className="text-ember-600" />
          <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-500">APPS</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {TOOLS.apps.map(t => (
            <div key={t.name} className="border border-forge-700/50 p-4 hover:border-forge-600 transition-colors"
              style={{ background: '#141210' }}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <h4 className="font-serif text-sm text-stone-200">{t.name}</h4>
                {t.link && (
                  <a href={t.link} target="_blank" rel="noopener noreferrer"
                    className="text-ash-600 hover:text-ember-400 transition-colors shrink-0 mt-0.5"
                    onClick={e => e.stopPropagation()}>
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
              <p className="font-sans text-xs text-ash-500 leading-relaxed">{t.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Books */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen size={12} className="text-ember-600" />
          <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-500">BOOKS</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {TOOLS.books.map(b => (
            <div key={b.name} className="border border-forge-700/50 p-4 hover:border-forge-600 transition-colors"
              style={{ background: '#141210' }}>
              <div className="mb-1.5">
                <h4 className="font-serif text-sm text-stone-200 leading-tight">{b.name}</h4>
                <span className="font-mono text-[9px] text-ember-600/60">{b.author}</span>
              </div>
              <p className="font-sans text-xs text-ash-500 leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Channels & Sites */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Tv2 size={12} className="text-ember-600" />
          <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-500">CHANNELS & SITES</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {TOOLS.channels.map(c => (
            <div key={c.name} className="border border-forge-700/50 p-4 hover:border-forge-600 transition-colors"
              style={{ background: '#141210' }}>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div>
                  <h4 className="font-serif text-sm text-stone-200 leading-tight">{c.name}</h4>
                  <span className="font-mono text-[9px] text-ash-700">{c.handle}</span>
                </div>
                {c.link && (
                  <a href={c.link} target="_blank" rel="noopener noreferrer"
                    className="text-ash-600 hover:text-ember-400 transition-colors shrink-0 mt-0.5">
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
              <p className="font-sans text-xs text-ash-500 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// MY LEARNING — personal tracker
// ────────────────────────────────────────────────────────────────
const STATUS_LABELS = {
  active: { label: 'LEARNING NOW', color: '#c8a46e', bg: '#c8a46e15' },
  queue:  { label: 'UP NEXT',      color: '#8a8078', bg: '#8a807815' },
  done:   { label: 'COMPLETED',    color: '#16a34a', bg: '#16a34a12' },
}

function LearningItem({ item, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [editTopic,  setEditTopic]  = useState(item.topic)
  const [editSource, setEditSource] = useState(item.source)
  const [editNotes,  setEditNotes]  = useState(item.notes)
  const [showNotes,  setShowNotes]  = useState(false)
  const cfg = STATUS_LABELS[item.status]

  function saveEdit() {
    if (!editTopic.trim()) return
    onUpdate(item.id, { topic: editTopic.trim(), source: editSource.trim(), notes: editNotes.trim() })
    setEditing(false)
  }

  return (
    <div className="border border-forge-700/50 hover:border-forge-600 transition-colors" style={{ background: '#141210' }}>
      <div className="flex items-start gap-3 p-3">
        {/* Status cycle button */}
        <button
          onClick={() => onUpdate(item.id, { status: item.status === 'active' ? 'done' : item.status === 'queue' ? 'active' : 'done' })}
          className="w-3.5 h-3.5 border shrink-0 flex items-center justify-center mt-0.5 transition-colors"
          style={{ borderColor: cfg.color, background: item.status === 'done' ? cfg.color : 'transparent' }}
          title="Click to mark done"
        >
          {item.status === 'done' && <Check size={8} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
        </button>

        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="space-y-2">
              <input type="text" value={editTopic} onChange={e => setEditTopic(e.target.value)}
                className="w-full font-sans text-xs text-ash-200 border border-forge-600 px-2 py-1 focus:outline-none focus:border-ember-700 placeholder-ash-700"
                style={{ background: '#1c1916' }} placeholder="Topic…" autoFocus />
              <input type="text" value={editSource} onChange={e => setEditSource(e.target.value)}
                className="w-full font-mono text-[10px] text-ash-400 border border-forge-600 px-2 py-1 focus:outline-none focus:border-ember-700 placeholder-ash-700"
                style={{ background: '#1c1916' }} placeholder="Source (book, course, YouTube…)" />
              <textarea value={editNotes} onChange={e => setEditNotes(e.target.value)}
                className="w-full font-sans text-xs text-ash-400 border border-forge-600 px-2 py-1.5 focus:outline-none focus:border-ember-700 placeholder-ash-700 resize-none"
                style={{ background: '#1c1916' }} placeholder="Notes…" rows={2} />
              <div className="flex gap-2">
                <button onClick={saveEdit} className="font-mono text-[9px] text-ember-400 border border-ember-700/50 px-2 py-1 hover:border-ember-600 transition-colors flex items-center gap-1">
                  <Check size={8} />SAVE
                </button>
                <button onClick={() => setEditing(false)} className="font-mono text-[9px] text-ash-600 hover:text-ash-400 transition-colors px-2 py-1">
                  CANCEL
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className={`font-sans text-sm leading-snug ${item.status === 'done' ? 'line-through text-ash-600' : 'text-ash-300'}`}>
                {item.topic}
              </p>
              {item.source && (
                <p className="font-mono text-[9px] text-ash-700 mt-0.5">{item.source}</p>
              )}
              {item.notes && showNotes && (
                <p className="font-sans text-xs text-ash-500 leading-relaxed mt-2 border-l border-forge-700 pl-2">{item.notes}</p>
              )}
              {item.notes && (
                <button onClick={() => setShowNotes(s => !s)}
                  className="font-mono text-[9px] text-ash-700 hover:text-ash-500 transition-colors mt-1">
                  {showNotes ? '▲ hide notes' : '▼ notes'}
                </button>
              )}
            </>
          )}
        </div>

        {/* Status badge + actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          <select
            value={item.status}
            onChange={e => onUpdate(item.id, { status: e.target.value })}
            className="font-mono text-[9px] border px-1.5 py-0.5 focus:outline-none cursor-pointer"
            style={{ color: cfg.color, borderColor: `${cfg.color}40`, background: cfg.bg }}
          >
            <option value="active">NOW</option>
            <option value="queue">NEXT</option>
            <option value="done">DONE</option>
          </select>
          <button onClick={() => setEditing(true)} className="text-ash-700 hover:text-ash-400 transition-colors p-0.5">
            <Pencil size={10} />
          </button>
          <button onClick={() => onDelete(item.id)} className="text-ash-700 hover:text-ember-500 transition-colors p-0.5">
            <X size={10} />
          </button>
        </div>
      </div>
    </div>
  )
}

function MyLearningSection({ items, onAdd, onUpdate, onDelete }) {
  const [form, setForm] = useState({ topic: '', source: '' })
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')

  function submit(e) {
    e.preventDefault()
    if (!form.topic.trim()) return
    onAdd(form)
    setForm({ topic: '', source: '' })
    setShowForm(false)
  }

  const groups = [
    { key: 'active', ...STATUS_LABELS.active },
    { key: 'queue',  ...STATUS_LABELS.queue  },
    { key: 'done',   ...STATUS_LABELS.done   },
  ]

  const filtered = filter === 'all' ? items : items.filter(i => i.status === filter)

  const activeCount = items.filter(i => i.status === 'active').length
  const queueCount  = items.filter(i => i.status === 'queue').length
  const doneCount   = items.filter(i => i.status === 'done').length

  return (
    <div>
      {/* Stats + add button */}
      <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
        <div className="flex items-center gap-4">
          {[
            { label: 'LEARNING', value: activeCount, color: '#c8a46e' },
            { label: 'QUEUED',   value: queueCount,  color: '#8a8078' },
            { label: 'DONE',     value: doneCount,   color: '#16a34a' },
          ].map(s => (
            <div key={s.label} className="flex items-center gap-1.5">
              <span className="font-mono text-sm leading-none" style={{ color: s.color }}>{s.value}</span>
              <span className="font-mono text-[9px] text-ash-700">{s.label}</span>
            </div>
          ))}
        </div>
        <button
          onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-1.5 font-mono text-[10px] text-ash-600 hover:text-ember-400 transition-colors border border-forge-700/40 hover:border-ember-700/30 px-3 py-1.5"
        >
          <Plus size={10} />{showForm ? 'CANCEL' : 'ADD TOPIC'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <form onSubmit={submit} className="border border-forge-700/60 p-4 mb-5 space-y-3" style={{ background: '#141210' }}>
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">WHAT ARE YOU LEARNING?</label>
            <input type="text" value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
              placeholder="e.g., React Server Components, TypeScript generics, Tailwind animations…"
              className="w-full font-sans text-xs text-ash-200 border border-forge-600 px-2 py-1.5 focus:outline-none focus:border-ember-700 placeholder-ash-700"
              style={{ background: '#1c1916' }} autoFocus />
          </div>
          <div>
            <label className="font-mono text-[10px] text-ash-700 tracking-wider block mb-1">SOURCE (optional)</label>
            <input type="text" value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
              placeholder="e.g., Fireship video, Josh Comeau course, official docs…"
              className="w-full font-mono text-[10px] text-ash-300 border border-forge-600 px-2 py-1.5 focus:outline-none focus:border-ember-700 placeholder-ash-700"
              style={{ background: '#1c1916' }} />
          </div>
          <button type="submit"
            className="font-mono text-[10px] text-stone-900 bg-ember-500 hover:bg-ember-400 transition-colors px-4 py-1.5 tracking-wider">
            ADD TO LIST →
          </button>
        </form>
      )}

      {/* Filter tabs */}
      {items.length > 0 && (
        <div className="flex items-center gap-1 mb-4">
          {[
            { id: 'all',    label: `ALL (${items.length})` },
            { id: 'active', label: `NOW (${activeCount})` },
            { id: 'queue',  label: `NEXT (${queueCount})` },
            { id: 'done',   label: `DONE (${doneCount})` },
          ].map(f => (
            <button key={f.id} onClick={() => setFilter(f.id)}
              className="font-mono text-[10px] px-3 py-1.5 transition-colors border"
              style={{
                color: filter === f.id ? '#c8a46e' : '#4d4740',
                borderColor: filter === f.id ? '#c8a46e40' : '#2a2520',
                background: filter === f.id ? '#c8a46e08' : 'transparent',
              }}>
              {f.label}
            </button>
          ))}
        </div>
      )}

      {/* Items */}
      {items.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-forge-800" style={{ background: '#141210' }}>
          <p className="font-mono text-xs text-ash-700">Nothing tracked yet.</p>
          <p className="font-mono text-[10px] text-ash-800 mt-1">Add a topic above to start building your list.</p>
        </div>
      ) : filter === 'all' ? (
        // Grouped view when showing all
        <div className="space-y-6">
          {groups.map(g => {
            const groupItems = items.filter(i => i.status === g.key)
            if (groupItems.length === 0) return null
            return (
              <div key={g.key}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ background: g.color }} />
                  <span className="font-mono text-[10px] tracking-[0.15em]" style={{ color: g.color }}>{g.label}</span>
                  <span className="font-mono text-[9px] text-ash-700">{groupItems.length}</span>
                </div>
                <div className="space-y-2">
                  {groupItems.map(item => (
                    <LearningItem key={item.id} item={item} onUpdate={onUpdate} onDelete={onDelete} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        // Flat view when filtered
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <p className="font-mono text-[10px] text-ash-700 py-4">Nothing here yet.</p>
          ) : filtered.map(item => (
            <LearningItem key={item.id} item={item} onUpdate={onUpdate} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// Main export
// ────────────────────────────────────────────────────────────────
const SUBTABS = [
  { id: 'learn',      label: 'HOW TO LEARN' },
  { id: 'discipline', label: 'DISCIPLINE'   },
  { id: 'tools',      label: 'TOOLS'        },
  { id: 'mylist',     label: 'MY LEARNING'  },
]

export default function GrowView({ items, onAdd, onUpdate, onDelete }) {
  const [sub, setSub] = useState('learn')

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className="font-mono text-xs tracking-[0.25em] text-ash-500 mb-1">GROW</h2>
        <p className="font-mono text-[10px] text-ash-700">
          How to learn, how to stay sharp, and what to use.
        </p>
      </div>

      {/* Sub-navigation */}
      <div className="flex items-center gap-0 border-b border-forge-800 mb-6 overflow-x-auto">
        {SUBTABS.map(t => (
          <button
            key={t.id}
            onClick={() => setSub(t.id)}
            className="font-mono text-[10px] tracking-[0.15em] px-4 py-3 transition-colors shrink-0 border-b-2"
            style={{
              color: sub === t.id ? '#c8a46e' : '#4d4740',
              borderBottomColor: sub === t.id ? '#c8a46e' : 'transparent',
              marginBottom: -1,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Section content */}
      {sub === 'learn'      && <LearnSection />}
      {sub === 'discipline' && <DisciplineSection />}
      {sub === 'tools'      && <ToolsSection />}
      {sub === 'mylist'     && (
        <MyLearningSection
          items={items}
          onAdd={onAdd}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      )}
    </div>
  )
}
