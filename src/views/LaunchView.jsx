import { useState } from 'react'
import { ExternalLink, Check } from 'lucide-react'

// ────────────────────────────────────────────────────────────────
// Static content
// ────────────────────────────────────────────────────────────────

const YOUR_STORY = {
  headline: 'Your story is the strategy.',
  body: `You're a licensed journeyman electrician who codes apps on a 5-acre homestead at night after feeding the chickens. That combination — trade skill, land, and software — is genuinely rare. There are millions of electricians. Millions of homesteaders. A tiny sliver of developers. You sit at that intersection, and every app you build comes from a real problem you actually have.

That's not just a nice detail. That's your unfair advantage. When you launch Sparky's Guidebook, you're not some startup founder who thinks electricians need an app. You ARE an electrician. That authenticity cuts through noise in a way that no marketing budget can buy.

Lead with the story every time. Not "here's my app" — but "I built this for myself, and now it's yours too."`,
  principles: [
    { tag: '01', text: 'Build in public — share the journey, not just the launches.' },
    { tag: '02', text: 'Ship early. Feedback from real users is worth 10x of building in isolation.' },
    { tag: '03', text: 'One platform at a time. Go deep on one before spreading thin.' },
    { tag: '04', text: 'Document everything. Your process is as interesting as your product.' },
    { tag: '05', text: 'Free first. Get users. Revenue follows a loyal audience.' },
  ],
}

const CHANNELS = [
  {
    name: 'Reddit',
    icon: '📣',
    fit: 'HIGH',
    fitColor: '#16a34a',
    desc: 'Deeply targeted. There is a subreddit for every single app you\'re building — electricians, homesteaders, personal finance, indie games. A well-timed, authentic post can drive thousands of users in a day.',
    tips: ['Lead with the personal story, not the product', 'Answer questions in the community BEFORE you launch', 'Don\'t spam — one genuine launch post per relevant sub', 'Reply to every comment on launch day'],
    link: 'https://reddit.com',
  },
  {
    name: 'Twitter / X',
    icon: '🐦',
    fit: 'HIGH',
    fitColor: '#16a34a',
    desc: 'The build-in-public home base. Developers, indie hackers, and curious people follow makers here. Weekly "what I shipped" posts build an audience over time. Your story is highly tweetable.',
    tips: ['Post weekly: "what I built this week + a screenshot"', 'Use #buildinpublic and #indiedev tags', 'Share failures and blockers — people root for the honest struggle', 'Thread format for launches — one tweet per feature'],
    link: 'https://twitter.com',
  },
  {
    name: 'TikTok / Reels',
    icon: '📱',
    fit: 'HIGH',
    fitColor: '#16a34a',
    desc: 'Massive reach for visual demos. "Day in the life of a journeyman electrician who codes" is a hook that writes itself. Short app walkthroughs, homestead clips, and dev process videos all perform well.',
    tips: ['Film a 60-second app walkthrough per app', '"Electrician by day, developer by night" framing is gold', 'Show the homestead — animals + code is a powerful combo', 'Post 3x/week while building momentum'],
    link: 'https://tiktok.com',
  },
  {
    name: 'Product Hunt',
    icon: '🚀',
    fit: 'MEDIUM',
    fitColor: '#c8a46e',
    desc: 'Tech-savvy early adopters who love discovering new tools. Great for Command Center and apps with a developer angle. Less impact for trade-specific tools, but still worth a launch post.',
    tips: ['Schedule launches for Tuesday–Thursday', 'Have 20+ supporters ready to upvote on day one', 'Write a personal story in your maker comment', 'Respond to every single comment'],
    link: 'https://producthunt.com',
  },
  {
    name: 'Facebook Groups',
    icon: '👥',
    fit: 'HIGH',
    fitColor: '#16a34a',
    desc: 'Underestimated by developers, beloved by the people who need your apps. Electrician trade groups, homesteading groups, and backyard chicken communities have hundreds of thousands of active members.',
    tips: ['Join groups first. Participate for 2–4 weeks before posting', 'Ask for feedback, not users ("built this for myself, what would you add?")', 'Homesteading and chicken groups are especially active', 'Respond to every comment within 24 hours'],
    link: 'https://facebook.com/groups',
  },
  {
    name: 'LinkedIn',
    icon: '💼',
    fit: 'MEDIUM',
    fitColor: '#c8a46e',
    desc: 'Best for Sparky\'s Guidebook and your professional story. "I\'m a journeyman electrician who taught himself to code and built a study app for the trade" is a post that goes viral on LinkedIn regularly.',
    tips: ['One long-form post about your journey (2,000+ chars)', 'Tag IBEW, electrical contractor companies', 'Share your portfolio URL in your bio', 'Connect with electrical instructors and trade school teachers'],
    link: 'https://linkedin.com',
  },
]

const PROJECT_PLANS = [
  {
    emoji: '⚡',
    name: "Sparky's Guidebook",
    tagline: '"I built the app I wish I had for my journeyman exam."',
    audience: 'Apprentice electricians, journeyman exam preppers, IBEW members, trade school students',
    audienceSize: '~800K active apprentices in the US alone',
    platforms: ['r/electricians', 'r/AskElectricians', 'Facebook: "Electricians" groups', 'IBEW local pages', 'LinkedIn', 'Trade school instructors'],
    angle: 'You\'re not a startup. You\'re a journeyman who was frustrated with the lack of good tools and built one. That credibility is everything in a trade community that distrusts outsiders.',
    launchMessage: '"I\'m a licensed journeyman electrician. I built this app while studying for my own exam — NEC reference, wire diagrams, practice questions, field calculators. It\'s free. No ads, no subscription. Just the tool I needed."',
    checklist: [
      'Deploy to Vercel + get live URL',
      'Post in r/electricians with personal story',
      'Join 3 Facebook electrician groups, participate for 2 weeks',
      'Post in FB groups once active',
      'LinkedIn post: "journeyman electrician who codes"',
      'DM 5 electrical instructors at trade schools',
      'Submit to Product Hunt',
    ],
    accent: '#c8a46e',
  },
  {
    emoji: '📒',
    name: 'Project Ledger',
    tagline: '"Free envelope budgeting. No subscription. Works offline."',
    audience: 'Families on tight budgets, YNAB refugees, people new to budgeting',
    audienceSize: 'r/personalfinance has 18M members',
    platforms: ['r/personalfinance', 'r/ynab (comparison posts)', 'r/frugal', 'r/povertyfinance', 'TikTok #moneytok', 'Facebook budget groups'],
    angle: 'The personal finance app market is crowded, but every major app has a subscription. "Free, offline, envelope budgeting with zero subscription" is a real differentiator. Lead with that.',
    launchMessage: '"I was tired of paying $15/month for YNAB. I built my own envelope budgeting app. It\'s free, it works offline, and there\'s no subscription — ever. Here\'s what it looks like."',
    checklist: [
      'Deploy + get live URL',
      'Post in r/personalfinance (soft launch for feedback)',
      'Post in r/ynab as an alternative',
      'Record 60-second TikTok demo walkthrough',
      'Post in Facebook budget/frugal living groups',
      'Submit to Product Hunt',
    ],
    accent: '#8a6a3a',
  },
  {
    emoji: '🌿',
    name: 'Shire Farms',
    tagline: '"Track your homestead — animals, garden, health records — all in one place."',
    audience: 'Backyard chicken keepers, small farm owners, homesteaders, hobby farmers, preppers',
    audienceSize: 'r/BackYardChickens has 500K members. Facebook homesteading groups have millions.',
    platforms: ['r/homesteading', 'r/BackYardChickens', 'r/selfreliance', 'Facebook: "Homesteading" groups (1M+ members)', 'TikTok #homestead', 'Instagram #homesteadlife'],
    angle: 'There is almost no good free software for small farm and homestead management. The ones that exist are expensive ag tools for large operations. You\'re building for the backyard farmer — and you ARE one.',
    launchMessage: '"I track my chickens, ducks, dogs, cats, garden, and 5 acres with this app I built for myself. Animal health logs, feeding schedules, egg counts, garden planting calendar — all free. Homesteaders, I made this for you."',
    checklist: [
      'Deploy + get live URL',
      'Record a homestead + app demo video (show real animals)',
      'Post in r/BackYardChickens and r/homesteading',
      'Join 3 Facebook homesteading groups, be active for 2 weeks',
      'Post the video to TikTok and Instagram Reels',
      'Submit to Product Hunt',
      'Reach out to homestead YouTube channels for potential features',
    ],
    accent: '#4a7a3a',
  },
  {
    emoji: '🏮',
    name: 'The Last Lighthouse',
    tagline: '"A hand-crafted narrative game about finding light in the darkest places."',
    audience: 'Indie game fans, narrative game enthusiasts, itch.io community, game dev followers',
    audienceSize: 'itch.io has 10M+ registered users. r/indiegaming has 200K.',
    platforms: ['itch.io (launch platform)', 'r/indiegaming', 'r/gamedev', 'Twitter #gamedev #indiedev', 'TikTok devlog series', 'Discord game dev servers'],
    angle: 'The emotional story behind the game is as marketable as the game itself. A journeyman electrician building a hand-crafted narrative game on a homestead at night — that\'s a devlog people follow. Document the process.',
    launchMessage: '"Building a narrative game late at night when the homestead is quiet. It\'s about finding light in hard places. Here\'s where I am so far — [screenshot/clip]."',
    checklist: [
      'Start a devlog Twitter/X thread — post weekly updates',
      'Post early screenshots to r/indiegaming for feedback',
      'Create itch.io page with devlog from the start',
      'Record TikTok devlog series: "building my first indie game"',
      'Join indie dev Discord communities',
      'Alpha release on itch.io when core loop is done',
    ],
    accent: '#8a4a2a',
  },
]

const CONTENT_IDEAS = [
  {
    type: 'WEEKLY',
    title: 'What I Built This Week',
    platform: 'Twitter/X',
    template: 'This week on [project]: [1-2 sentences on what changed]. Screenshot attached. [progress %] complete. #buildinpublic #indiedev',
    effort: 'Low',
  },
  {
    type: 'LAUNCH',
    title: 'The Personal Story Post',
    platform: 'Reddit / LinkedIn',
    template: '"I\'m a journeyman electrician who teaches himself to code on a 5-acre homestead. I built [app] because [personal reason]. It\'s free. Here\'s what it does — [link]."',
    effort: 'Medium',
  },
  {
    type: 'VIDEO',
    title: '60-Second App Demo',
    platform: 'TikTok / Reels',
    template: 'Hook (0-3s): "[problem statement]". Demo (3-50s): walk through app. CTA (50-60s): "link in bio, completely free". Add homestead B-roll if relevant.',
    effort: 'Medium',
  },
  {
    type: 'STORY',
    title: 'The Journey Post',
    platform: 'LinkedIn / Twitter Thread',
    template: '"18 months ago I didn\'t know how to code. Now I have [N] apps in production. Here\'s what I learned — [thread or long post]." Post this once you have 3+ deployed apps.',
    effort: 'High',
  },
  {
    type: 'COMMUNITY',
    title: 'Ask for Feedback',
    platform: 'Reddit / Facebook',
    template: '"I built [app] for [community]. It\'s still early and I\'d love feedback from people who actually [do the thing]. What would you add? What\'s missing?" — Don\'t sell. Ask.',
    effort: 'Low',
  },
  {
    type: 'DEVLOG',
    title: 'Show the Hard Parts',
    platform: 'Twitter / TikTok',
    template: '"Spent 4 hours debugging [X]. Turns out [short explanation]. Here\'s what it looks like now — [before/after screenshot]. The blockers are part of the journey." Authenticity beats polish.',
    effort: 'Low',
  },
]

// ────────────────────────────────────────────────────────────────
// Sub-components
// ────────────────────────────────────────────────────────────────

function StrategySection() {
  const [open, setOpen] = useState(false)
  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="border border-ember-700/30 p-6 sm:p-8 relative overflow-hidden" style={{ background: '#141210' }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(200,164,110,0.04) 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
        <p className="font-mono text-[9px] tracking-[0.3em] text-ember-600/50 mb-3 uppercase">Your Unfair Advantage</p>
        <h2 className="font-serif text-2xl sm:text-3xl text-stone-100 leading-tight mb-5">{YOUR_STORY.headline}</h2>
        <div className="space-y-3">
          {YOUR_STORY.body.split('\n\n').map((para, i) => (
            <p key={i} className="font-sans text-sm text-ash-400 leading-relaxed">{para}</p>
          ))}
        </div>
      </div>

      {/* Core principles */}
      <div>
        <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-4">CORE PRINCIPLES</h3>
        <div className="space-y-2">
          {YOUR_STORY.principles.map(p => (
            <div key={p.tag} className="flex items-start gap-4 border border-forge-800 px-4 py-3 hover:border-forge-700 transition-colors" style={{ background: '#141210' }}>
              <span className="font-mono text-[10px] text-ember-600/50 shrink-0 mt-0.5">{p.tag}</span>
              <p className="font-sans text-sm text-ash-400 leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Channels */}
      <div>
        <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-4">WHERE TO SHOW UP</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {CHANNELS.map(ch => (
            <div key={ch.name} className="border border-forge-700/50 p-4 hover:border-forge-600 transition-colors flex flex-col gap-3" style={{ background: '#141210' }}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg leading-none">{ch.icon}</span>
                  <h4 className="font-serif text-sm text-stone-200">{ch.name}</h4>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[9px] px-1.5 py-0.5 border" style={{ color: ch.fitColor, borderColor: `${ch.fitColor}40` }}>
                    {ch.fit}
                  </span>
                  <a href={ch.link} target="_blank" rel="noopener noreferrer"
                    className="text-ash-700 hover:text-ember-400 transition-colors">
                    <ExternalLink size={10} />
                  </a>
                </div>
              </div>
              <p className="font-sans text-xs text-ash-500 leading-relaxed">{ch.desc}</p>
              <ul className="space-y-1 mt-auto">
                {ch.tips.map((t, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-ember-700 shrink-0 text-xs mt-0.5">—</span>
                    <span className="font-sans text-xs text-ash-600 leading-snug">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ProjectsSection() {
  const [openIdx, setOpenIdx] = useState(0)

  return (
    <div className="space-y-3">
      <p className="font-mono text-[10px] text-ash-600 mb-5">
        Per-app launch plans — audience, message, and checklist. Click to expand.
      </p>
      {PROJECT_PLANS.map((plan, i) => {
        const isOpen = openIdx === i
        return (
          <div key={plan.name}
            className="border overflow-hidden transition-colors"
            style={{ background: '#141210', borderColor: isOpen ? `${plan.accent}40` : '#2a2520' }}>
            {/* Header */}
            <button
              className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-forge-900/40 transition-colors"
              onClick={() => setOpenIdx(isOpen ? -1 : i)}
            >
              <span className="text-2xl leading-none shrink-0">{plan.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="font-serif text-base text-stone-200 leading-tight">{plan.name}</p>
                <p className="font-mono text-[10px] mt-0.5" style={{ color: plan.accent }}>{plan.tagline}</p>
              </div>
              <span className="font-mono text-[10px] shrink-0" style={{ color: plan.accent }}>{isOpen ? '▲' : '▼'}</span>
            </button>

            {/* Body */}
            {isOpen && (
              <div className="border-t border-forge-800 px-5 py-5 space-y-5">
                {/* Audience */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <p className="font-mono text-[9px] tracking-[0.2em] text-ash-700 mb-2 uppercase">Target Audience</p>
                    <p className="font-sans text-sm text-ash-400 leading-relaxed">{plan.audience}</p>
                    <p className="font-mono text-[10px] mt-1.5" style={{ color: plan.accent }}>{plan.audienceSize}</p>
                  </div>
                  <div>
                    <p className="font-mono text-[9px] tracking-[0.2em] text-ash-700 mb-2 uppercase">Where to Post</p>
                    <ul className="space-y-1">
                      {plan.platforms.map((p, j) => (
                        <li key={j} className="flex items-center gap-2">
                          <span className="w-1 h-1 rounded-full shrink-0" style={{ background: plan.accent }} />
                          <span className="font-mono text-[10px] text-ash-500">{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Angle */}
                <div>
                  <p className="font-mono text-[9px] tracking-[0.2em] text-ash-700 mb-2 uppercase">Your Angle</p>
                  <p className="font-sans text-sm text-ash-400 leading-relaxed">{plan.angle}</p>
                </div>

                {/* Launch message */}
                <div className="border-l-2 pl-4" style={{ borderColor: `${plan.accent}50` }}>
                  <p className="font-mono text-[9px] tracking-[0.2em] text-ash-700 mb-2 uppercase">Launch Message Template</p>
                  <p className="font-sans text-sm italic leading-relaxed" style={{ color: plan.accent }}>{plan.launchMessage}</p>
                </div>

                {/* Launch checklist */}
                <div>
                  <p className="font-mono text-[9px] tracking-[0.2em] text-ash-700 mb-3 uppercase">Launch Checklist</p>
                  <div className="space-y-2">
                    {plan.checklist.map((item, j) => (
                      <LaunchCheckItem key={j} text={item} storageKey={`launch_${plan.name}_${j}`} accent={plan.accent} />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function LaunchCheckItem({ text, storageKey, accent }) {
  const [done, setDone] = useState(() => {
    try { return localStorage.getItem(storageKey) === '1' } catch { return false }
  })
  function toggle() {
    const next = !done
    setDone(next)
    try { localStorage.setItem(storageKey, next ? '1' : '0') } catch {}
  }
  return (
    <button onClick={toggle} className="w-full flex items-start gap-3 text-left group">
      <div className="w-3.5 h-3.5 border shrink-0 flex items-center justify-center mt-0.5 transition-colors"
        style={{ borderColor: done ? accent : '#3d3730', background: done ? accent : 'transparent' }}>
        {done && <Check size={8} strokeWidth={3} style={{ color: '#0d0b0a' }} />}
      </div>
      <span className={`font-sans text-sm leading-snug transition-colors ${done ? 'line-through text-ash-700' : 'text-ash-400 group-hover:text-ash-300'}`}>
        {text}
      </span>
    </button>
  )
}

function ContentSection() {
  const EFFORT_COLOR = { Low: '#16a34a', Medium: '#c8a46e', High: '#e05353' }
  const TYPE_COLOR   = { WEEKLY: '#c8a46e', LAUNCH: '#ca8a04', VIDEO: '#8b5cf6', STORY: '#e05353', COMMUNITY: '#16a34a', DEVLOG: '#3b82f6' }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[10px] text-ash-600 leading-relaxed max-w-xl mb-5">
          Content ideas and post templates. Copy, adapt, and ship. Consistency beats perfection — one authentic post per week compounds fast.
        </p>
      </div>

      {/* Sequencing advice */}
      <div className="border border-forge-700/50 p-5" style={{ background: '#141210' }}>
        <p className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-4">RECOMMENDED SEQUENCE</p>
        <div className="space-y-3">
          {[
            { step: '1', title: 'This week', action: 'Start tweeting weekly progress updates. No audience needed — start the habit now.' },
            { step: '2', title: 'Before launch', action: 'Join every relevant subreddit and Facebook group. Participate. Become a member, not an advertiser.' },
            { step: '3', title: 'Deploy day', action: 'Post to every platform on the same day. Coordinate the launch. One push.' },
            { step: '4', title: 'Week after', action: 'Respond to every piece of feedback. Patch quickly. Post the "launch results" update (honest numbers).' },
            { step: '5', title: 'Ongoing', action: 'Ship a small improvement every week. Post about it. The audience grows with the product.' },
          ].map(s => (
            <div key={s.step} className="flex items-start gap-4">
              <div className="w-5 h-5 rounded-full border border-ember-700/50 flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: '#c8a46e12' }}>
                <span className="font-mono text-[9px] text-ember-500">{s.step}</span>
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-mono text-[10px] text-ember-400">{s.title}</span>
                <p className="font-sans text-sm text-ash-400 leading-relaxed mt-0.5">{s.action}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Content templates */}
      <div>
        <h3 className="font-mono text-[10px] tracking-[0.2em] text-ash-600 mb-4">POST TEMPLATES</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CONTENT_IDEAS.map(idea => (
            <div key={idea.title} className="border border-forge-700/50 p-4 hover:border-forge-600 transition-colors" style={{ background: '#141210' }}>
              <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                <span className="font-mono text-[9px] px-1.5 py-0.5 border"
                  style={{ color: TYPE_COLOR[idea.type] || '#c8a46e', borderColor: `${TYPE_COLOR[idea.type] || '#c8a46e'}40` }}>
                  {idea.type}
                </span>
                <span className="font-mono text-[9px] text-ash-600">{idea.platform}</span>
                <span className="font-mono text-[9px] ml-auto" style={{ color: EFFORT_COLOR[idea.effort] || '#8a8078' }}>
                  {idea.effort} effort
                </span>
              </div>
              <h4 className="font-serif text-sm text-stone-200 mb-2">{idea.title}</h4>
              <p className="font-sans text-xs text-ash-500 leading-relaxed italic border-l border-forge-700 pl-3">{idea.template}</p>
            </div>
          ))}
        </div>
      </div>

      {/* The big picture reminder */}
      <div className="border border-forge-700/40 p-5" style={{ background: '#141210' }}>
        <p className="font-mono text-[9px] tracking-[0.2em] text-ash-700 mb-3">REMEMBER THIS</p>
        <p className="font-sans text-sm text-ash-400 leading-relaxed">
          You don't need to go viral. You need to reach the <em className="text-ash-300">right</em> people.
          One post in r/electricians that resonates with your community is worth more than 10,000 random impressions.
          The goal isn't fame — it's putting a genuinely useful free tool in the hands of people who need it.
          The audience comes from showing up consistently and building things that solve real problems.
          You already do that. Now it's time to let people know.
        </p>
      </div>
    </div>
  )
}

// ────────────────────────────────────────────────────────────────
// Main export
// ────────────────────────────────────────────────────────────────
const SUBTABS = [
  { id: 'strategy', label: 'STRATEGY'       },
  { id: 'projects', label: 'PER-APP PLANS'  },
  { id: 'content',  label: 'CONTENT IDEAS'  },
]

export default function LaunchView() {
  const [sub, setSub] = useState('strategy')

  return (
    <div>
      <div className="mb-6">
        <h2 className="font-mono text-xs tracking-[0.25em] text-ash-500 mb-1">LAUNCH</h2>
        <p className="font-mono text-[10px] text-ash-700">
          Getting your work into the hands of people who need it.
        </p>
      </div>

      {/* Sub-nav */}
      <div className="flex items-center gap-0 border-b border-forge-800 mb-6 overflow-x-auto">
        {SUBTABS.map(t => (
          <button key={t.id} onClick={() => setSub(t.id)}
            className="font-mono text-[10px] tracking-[0.15em] px-4 py-3 transition-colors shrink-0 border-b-2"
            style={{
              color: sub === t.id ? '#c8a46e' : '#4d4740',
              borderBottomColor: sub === t.id ? '#c8a46e' : 'transparent',
              marginBottom: -1,
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {sub === 'strategy' && <StrategySection />}
      {sub === 'projects' && <ProjectsSection />}
      {sub === 'content'  && <ContentSection />}
    </div>
  )
}
