import { useEffect, useRef, useState, type CSSProperties, type JSX } from 'react'
import { DAILY_POSTS, DAILY_START, currentStreak, dayKey, type DailyLinkKey, type DailyPost } from '../lib/daily'
import { GithubIcon, InstagramIcon, LinkedInIcon, TikTokIcon, XIcon, YoutubeIcon } from './SocialIcons'
import * as m from '../paraglide/messages.js'

export type Mode = 'projects' | 'daily'

/* === Projects / Daily switch, with the one line that says what each side is === */

export function ModeBar({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  const pick = (next: Mode) => {
    if (next === mode) return
    // The daily view is much shorter than the ring, so start it from the top.
    const work = document.getElementById('work')
    if (work && window.scrollY > work.offsetTop) window.scrollTo({ top: work.offsetTop })
    onChange(next)
  }
  return (
    <div className="mode-bar">
      <div className="mode-switch" role="group" aria-label={m.mode_label()}>
        <button aria-pressed={mode === 'projects'} onClick={() => pick('projects')}>{m.mode_projects()}</button>
        <button aria-pressed={mode === 'daily'} onClick={() => pick('daily')}>{m.mode_daily()}</button>
      </div>
      <p>{mode === 'projects' ? m.mode_projects_line() : m.mode_daily_line()}</p>
    </div>
  )
}

/** Day number split into the shark's three fringes. */
function Prism({ n }: { n: number }) {
  const v = String(n).padStart(2, '0')
  return (
    <span className="pz" aria-hidden="true">
      <i className="r">{v}</i>
      <i className="g">{v}</i>
      <i className="u">{v}</i>
      <b>{v}</b>
    </span>
  )
}

/* === Streak: one square per day of the year === */

const LINKS: { key: DailyLinkKey; Icon: () => JSX.Element; label: () => string }[] = [
  { key: 'x', Icon: XIcon, label: () => m.social_x() },
  { key: 'linkedin', Icon: () => <LinkedInIcon />, label: () => m.social_linkedin() },
  { key: 'instagram', Icon: InstagramIcon, label: () => m.social_instagram() },
  { key: 'tiktok', Icon: TikTokIcon, label: () => m.social_tiktok() },
  { key: 'youtube', Icon: YoutubeIcon, label: () => m.social_youtube() },
]

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const

export function DailyStreak() {
  const today = new Date()
  const todayKey = dayKey(today)
  const latest = DAILY_POSTS[0]
  const byDay = new Map(DAILY_POSTS.map((p) => [p.date, p]))
  const firstYear = DAILY_START.getFullYear()
  const lastYear = Math.max(today.getFullYear(), latest.day.getFullYear())

  // Always opens on the current year.
  const [year, setYear] = useState(today.getFullYear())
  // A click pins a day; hovering any day only previews it until the pointer leaves the grid.
  type Pick = { key: string; post?: DailyPost }
  // Starts on the latest post, or on today when that post is from an earlier year.
  const [pinned, setPinned] = useState<Pick>(() =>
    latest.day.getFullYear() === today.getFullYear() ? { key: latest.date, post: latest } : { key: todayKey, post: byDay.get(todayKey) },
  )
  const [preview, setPreview] = useState<Pick | null>(null)

  // On narrow screens the year scrolls sideways: bring today (or the pinned day in other years) into the middle.
  const scrollRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = scrollRef.current
    const cell = box?.querySelector<HTMLElement>('.today') ?? box?.querySelector<HTMLElement>('.pinned')
    if (!box || !cell || box.scrollWidth <= box.clientWidth) return
    const offset = cell.getBoundingClientRect().left - box.getBoundingClientRect().left + box.scrollLeft
    box.scrollLeft = offset - box.clientWidth / 2 + cell.offsetWidth / 2
  }, [year])
  const sel = preview ?? pinned

  const locale = document.documentElement.lang || 'en'
  const monthName = new Intl.DateTimeFormat(locale, { month: 'short' })
  const dateName = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  // Weeks start on Monday; the first column is padded up to 1 January.
  const jan1 = new Date(year, 0, 1)
  const lead = (jan1.getDay() + 6) % 7
  const total = Math.round((new Date(year + 1, 0, 1).getTime() - jan1.getTime()) / 864e5)
  const cols = Math.ceil((lead + total) / 7)
  const cells: JSX.Element[] = []
  const months: { col: number; name: string }[] = []
  for (let i = 0; i < lead; i++) cells.push(<span key={`p${i}`} className="pad" />)
  for (let i = 0; i < total; i++) {
    const d = new Date(year, 0, 1 + i)
    const key = dayKey(d)
    if (d.getDate() === 1) months.push({ col: Math.floor((lead + i) / 7), name: monthName.format(d) })
    const post = byDay.get(key)
    const state = post ? 'on' : d < DAILY_START ? 'before' : key > todayKey ? 'future' : 'miss'
    const cls = [state, post === latest && 'latest', key === todayKey && 'today', key === sel.key && 'sel', key === pinned.key && 'pinned'].filter(Boolean).join(' ')
    const label = `${dateName.format(d)}${post ? `: ${post.title}` : ''}`
    cells.push(
      state === 'before' ? (
        <span key={key} className={cls} />
      ) : (
        <button key={key} className={cls} aria-label={label} aria-pressed={key === pinned.key} onClick={() => { setPinned({ key, post }); setPreview(null) }} onMouseEnter={() => setPreview({ key, post })} />
      ),
    )
  }

  const p = sel.post
  const selDay = new Date(`${sel.key}T00:00`)

  return (
    <div className="streak">
      <header>
        <div className="count">
          <Prism n={currentStreak(today)} />
          <span className="stats">
            <small>{m.daily_streak()}</small>
            <small>{m.daily_total({ count: String(DAILY_POSTS.length) })}</small>
          </span>
        </div>
        <div className="years">
          <button onClick={() => setYear(year - 1)} disabled={year <= firstYear} aria-label={m.daily_prev_year()}>←</button>
          <span>{year}</span>
          <button onClick={() => setYear(year + 1)} disabled={year >= lastYear} aria-label={m.daily_next_year()}>→</button>
        </div>
      </header>

      <div className="scroll" ref={scrollRef}>
        <div className="calendar" style={{ '--cols': cols } as CSSProperties}>
          <div className="months" aria-hidden="true">
            {months.map(({ col, name }) => (
              <span key={name} style={{ gridColumn: `${col + 1} / span 4` }}>{name}</span>
            ))}
          </div>
          <div className="grid" onMouseLeave={() => setPreview(null)}>{cells}</div>
        </div>
      </div>

      <div className="pick" aria-live="polite">
        <div>
          <small>
            {dateName.format(selDay)}
          </small>
          <h3 className={p ? '' : 'none'}>{p ? p.title : sel.key > todayKey ? m.daily_upcoming() : m.daily_no_post()}</h3>
        </div>
        {p && (
          <div className="links">
            {p.links.github && (
              <a className="cta" href={p.links.github} {...ext}>
                <GithubIcon /> {m.daily_source()} ↗
              </a>
            )}
            {LINKS.filter(({ key }) => p.links[key]).map(({ key, Icon, label }) => (
              <a key={key} className="social" href={p.links[key]} {...ext} aria-label={label()}>
                <Icon />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
