import { useEffect, useRef, useState, type JSX, type ReactNode } from 'react'
import { PROJECTS, type SocialKey } from '../lib/projects'
import { BACKGROUND_ID } from './PrismBackground'
import { GithubIcon, XIcon, RedditIcon, TikTokIcon, InstagramIcon, YoutubeIcon } from './SocialIcons'
import * as m from '../paraglide/messages.js'

const N = PROJECTS.length
const ARC = 210 // spacing between neighbouring cards along the ring, px
const ROW = 300 // spacing once the ring is unrolled into a row, px
const REVS = 2 // full turns of the ring before it unrolls
const R0 = (N * ARC) / (Math.PI * 2)
const FLAT_STEPS = N - 1 // cards you scroll past once the ring is unrolled

// Scroll progress through the stage (0 to 1) is split into three phases.
const RING_END = 0.45 // ring has finished spinning
const FLAT_AT = 0.65 // ring is fully unrolled; stepping through projects starts

const SOCIALS: { key: SocialKey; Icon: () => JSX.Element; label: () => string }[] = [
  { key: 'github', Icon: GithubIcon, label: () => m.social_github() },
  { key: 'x', Icon: XIcon, label: () => m.social_x() },
  { key: 'reddit', Icon: RedditIcon, label: () => m.social_reddit() },
  { key: 'tiktok', Icon: TikTokIcon, label: () => m.social_tiktok() },
  { key: 'instagram', Icon: InstagramIcon, label: () => m.social_instagram() },
  { key: 'youtube', Icon: YoutubeIcon, label: () => m.social_youtube() },
]

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const ease = (t: number) => t * t * (3 - 2 * t)

/** Scrolls by the distance that moves the unrolled row by exactly one project. */
function stepProject(stage: HTMLElement | null, dir: 1 | -1) {
  if (!stage) return
  const perProject = ((stage.offsetHeight - window.innerHeight) * (1 - FLAT_AT)) / FLAT_STEPS
  window.scrollBy({ top: dir * perProject, behavior: 'smooth' })
}

/** `stageExtra` sits over the stage, under the header (the Projects / Daily switch). */
export default function ProjectStage({ stageExtra }: { stageExtra?: ReactNode }) {
  const stageRef = useRef<HTMLElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const detailRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const progressRef = useRef(0)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const stage = stageRef.current
    const ring = ringRef.current
    const hero = heroRef.current
    const detail = detailRef.current
    if (!stage || !ring || !hero || !detail) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let p = 0
    let drift = 0
    let last = performance.now()
    let shown = 0
    let raf = 0
    let painted = false
    const background = document.getElementById(BACKGROUND_ID)

    function frame(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const range = stage!.offsetHeight - window.innerHeight
      const target = clamp((window.scrollY - stage!.offsetTop) / range)

      // Nothing to draw when scroll has settled and the ring is past its idle spin (which stops at p = 0.3).
      const settled = Math.abs(target - p) < 1e-4
      const spinning = !reduce && p < 0.3
      if (painted && settled && !spinning) {
        raf = requestAnimationFrame(frame)
        return
      }
      painted = true

      p = settled ? target : p + (target - p) * (reduce ? 1 : 0.12)
      progressRef.current = p
      background?.style.setProperty('--p', p.toFixed(4))

      const flat = ease(clamp((p - RING_END) / (FLAT_AT - RING_END))) // 0 = ring, 1 = flat row
      if (!reduce) drift += dt * 0.22 // idle rotation, faded out before the unroll starts
      const cRing = N * REVS * clamp(p / RING_END) + drift * (1 - clamp(p / 0.3))
      let cFlat = FLAT_STEPS * clamp((p - FLAT_AT) / (1 - FLAT_AT))
      cFlat += 0.7 * (Math.round(cFlat) - cFlat) // soft snap to a card

      const k = (1 - flat) / R0 // curvature; 0 means a straight line
      const s = ARC + (ROW - ARC) * flat
      // Floor the scale: on phones the row runs off both edges like a carousel instead of shrinking the cards.
      const fit = clamp(Math.min(window.innerWidth / 520, window.innerHeight / 820), 0.74, 1)
      const intro = 0.84 + 0.16 * ease(clamp(p / 0.3))
      // The row moves up a little once flat, to leave room for the project detail below it.
      const lift = -flat * window.innerHeight * 0.07
      ring!.style.transform = `translateY(${lift.toFixed(1)}px) scale(${fit * intro * (1.3 - 0.3 * flat)}) translateZ(${-140 * (1 - flat)}px) rotateX(${-9 * (1 - flat)}deg)`

      for (let i = 0; i < N; i++) {
        const el = cardRefs.current[i]
        if (!el) continue
        // The ring opens just left of the front card and unrolls to the right, so the row reads in list order.
        const d = ((((i - cRing + 0.5) % N) + N) % N) - 0.5 - cFlat
        const th = d * s * k
        const x = k > 1e-6 ? Math.sin(th) / k : d * s
        const z = k > 1e-6 ? (Math.cos(th) - 1) / k : 0
        const depth = (Math.cos(th) + 1) / 2
        const sc = 1 + 0.2 * flat * Math.max(0, 1 - Math.abs(d))
        el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${th.toFixed(4)}rad) scale(${sc.toFixed(3)})`
        el.style.opacity = (0.28 + 0.72 * depth).toFixed(3)
        // Half-pixel steps: a card is only re-drawn when its blur crosses a step, not on every frame.
        const blur = Math.round((1 - depth) * 10) / 2
        const filter = blur ? `blur(${blur}px)` : ''
        if (el.style.filter !== filter) el.style.filter = filter
        el.style.zIndex = String(Math.round(2000 + z))
      }

      const heroOpacity = 1 - clamp(p / 0.12)
      hero!.style.opacity = String(heroOpacity)
      hero!.style.transform = `translateY(${-p * 120}px)`
      const detailOpacity = clamp((flat - 0.6) / 0.4)
      detail!.style.opacity = String(detailOpacity)
      detail!.style.pointerEvents = detailOpacity > 0.5 ? 'auto' : 'none'
      detail!.style.transform = `translateY(${(1 - detailOpacity) * 16}px)`

      const idx = clamp(Math.round(cFlat), 0, N - 1)
      if (idx !== shown) {
        shown = idx
        setActive(idx)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    function onKey(e: KeyboardEvent) {
      if (progressRef.current < 0.6) return
      if (e.key === 'ArrowRight') stepProject(stage, 1)
      if (e.key === 'ArrowLeft') stepProject(stage, -1)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', onKey)
      background?.style.removeProperty('--p')
    }
  }, [])

  const project = PROJECTS[active]
  const socials = SOCIALS.filter(({ key }) => project.socials?.[key])

  return (
    <section className="stage" id="work" ref={stageRef}>
      <div className="sticky">
        <div className="hero" ref={heroRef}>
          <div className="foot">
            <p>{m.hero_tagline()}</p>
          </div>
        </div>

        <div className="scene">
          <div className="ring" ref={ringRef}>
            {PROJECTS.map((pr, i) => (
              <a
                key={pr.id}
                className="card"
                href={pr.url}
                target="_blank"
                rel="noopener noreferrer"
                ref={(el) => {
                  cardRefs.current[i] = el
                }}
              >
                <div className="cover" style={{ background: pr.cover, color: pr.ink }}>
                  <i>{pr.kind()}</i>
                  <span className="icon">{pr.icon}</span>
                  <b>{pr.title()}</b>
                </div>
                <div className="meta">
                  <span>{String(N - i).padStart(2, '0')}</span>
                  <span aria-hidden="true">↗</span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {stageExtra}

        <div className="detail" ref={detailRef}>
          <h2>{project.title()}</h2>
          <p>{project.tagline()}</p>
          <div className="nav">
            <button onClick={() => stepProject(stageRef.current, -1)} aria-label={m.project_prev()}>←</button>
            <a href={project.url} target="_blank" rel="noopener noreferrer">{m.project_visit()} ↗</a>
            <button onClick={() => stepProject(stageRef.current, 1)} aria-label={m.project_next()}>→</button>
          </div>
          <div className="socials">
            {socials.map(({ key, Icon, label }) => (
              <a key={key} href={project.socials![key]} target="_blank" rel="noopener noreferrer" aria-label={label()}>
                <Icon />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
