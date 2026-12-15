import SharkPaths from './SharkPaths'
import * as m from '../paraglide/messages.js'

export const CONTACT_HREF = 'mailto:bite@marcdshark.com'

export default function Header() {
  return (
    <header className="chrome">
      <a
        className="brand"
        href="#top"
        aria-label={m.nav_home_label()}
        onClick={(e) => {
          e.preventDefault()
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      >
        <svg className="prism-mark" width="40" height="38" viewBox="-14 -14 202 190" aria-hidden="true">
          <g className="r"><SharkPaths /></g>
          <g className="g"><SharkPaths /></g>
          <g className="u"><SharkPaths /></g>
          <g className="k"><SharkPaths /></g>
        </svg>
        <span>marcdshark</span>
      </a>
      <nav className="links">
        <a href="#work">{m.nav_projects()}</a>
        <a href="#about">{m.nav_about()}</a>
        <a className="cta" href={CONTACT_HREF}>{m.contact_button()}</a>
      </nav>
    </header>
  )
}
