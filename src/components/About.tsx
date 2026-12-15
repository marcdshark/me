import { CONTACT_HREF } from './Header'
import { GithubIcon, LinkedInIcon, XIcon } from './SocialIcons'
import * as m from '../paraglide/messages.js'

export default function About() {
  return (
    <section className="about" id="about">
      <small>{m.nav_about()}</small>
      <div className="copy">
        <p>
          <strong>{m.about_intro()}</strong> {m.about_shark()}
        </p>
        <p>{m.about_work()}</p>
        <p>{m.about_wave()}</p>
        <div className="nav">
          <a className="cta" href={CONTACT_HREF}>{m.contact_button()}</a>
          <a href="https://x.com/maarcdshark" target="_blank" rel="noopener noreferrer" aria-label={m.social_x()}>
            <XIcon />
          </a>
          <a href="https://www.linkedin.com/in/marcquel/" target="_blank" rel="noopener noreferrer" aria-label={m.social_linkedin()}>
            <LinkedInIcon />
          </a>
          <a href="https://github.com/marcdshark" target="_blank" rel="noopener noreferrer" aria-label={m.social_github()}>
            <GithubIcon />
          </a>
        </div>
      </div>
    </section>
  )
}
