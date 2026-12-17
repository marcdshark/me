import type { CSSProperties, ReactNode } from 'react'
import dracoMark from '../assets/draco.png'
import * as m from '../paraglide/messages.js'

export type SocialKey = 'github' | 'x' | 'reddit' | 'tiktok' | 'instagram' | 'youtube'

export interface Project {
  id: string
  title: () => string
  tagline: () => string
  kind: () => string
  url: string
  socials?: Partial<Record<SocialKey, string>>
  /** Product mark, drawn in the cover's ink colour. */
  icon: ReactNode
  /** Cover gradient and ink, taken from the product's own brand colours. */
  cover: string
  ink: string
}

/** Newest first. The number on each card is the order they were built in, so the last entry is 01. */
export const PROJECTS: Project[] = [
  {
    id: 'amor-it',
    title: () => m.project_amorit_title(),
    tagline: () => m.project_amorit_tagline(),
    kind: () => m.project_amorit_kind(),
    url: 'https://amor-it.com',
    // The heart-topped "i" from the Amor-it app icon.
    icon: (
      <svg viewBox="80 45 352 426" fill="currentColor">
        <path d="M256 270V446" stroke="currentColor" strokeWidth="30" strokeLinecap="round" />
        <path transform="translate(64 -14) scale(16)" d="M12 22 3.2 13.2a5.2 5.2 0 0 1 7.35-7.35L12 7.3l1.45-1.45a5.2 5.2 0 0 1 7.35 7.35Z" />
      </svg>
    ),
    cover: 'linear-gradient(155deg,#e0283f,#a50d25)',
    ink: '#fcfbf8',
  },
  {
    id: 'drawbook',
    title: () => m.project_drawbook_title(),
    tagline: () => m.project_drawbook_tagline(),
    kind: () => m.project_drawbook_kind(),
    url: 'https://getdrawbook.com',
    icon: (
      <svg viewBox="0 0 16 17" fill="currentColor">
        <path opacity=".5" d="M0 0H12V12H0Z" />
        <path opacity=".5" d="M8 1A8 8 0 0 1 8 17Z" />
        <path d="M8 1A8 8 0 0 1 12 2.0718V12H8Z" />
      </svg>
    ),
    cover: 'linear-gradient(155deg,#f7f5f0,#d6d0c3)',
    ink: '#32302d',
  },
  {
    id: 'ownsmith',
    title: () => m.project_ownsmith_title(),
    tagline: () => m.project_ownsmith_tagline(),
    kind: () => m.project_ownsmith_kind(),
    url: 'https://ownsmith.com',
    icon: (
      <svg viewBox="0 0 64 64" fill="currentColor">
        <rect x="28" y="4" width="8" height="6" />
        <rect x="11" y="10" width="42" height="7" />
        <rect x="11" y="19" width="42" height="7" />
        <rect x="11" y="28" width="42" height="7" />
        <rect x="28" y="35" width="8" height="18" />
        <circle cx="32" cy="59" r="5" />
      </svg>
    ),
    cover: 'linear-gradient(155deg,#2c2c2c,#0a0a0a)',
    ink: '#fafafa',
  },
  {
    id: 'draco',
    title: () => m.project_draco_title(),
    tagline: () => m.project_draco_tagline(),
    kind: () => m.project_draco_kind(),
    url: 'https://www.draco-platform.com/',
    socials: {
      github: 'https://github.com/draco-platform/protocol',
      x: 'https://x.com/dracoplatform',
      reddit: 'https://www.reddit.com/r/dracoplatform/',
      tiktok: 'https://www.tiktok.com/@dracoplatform',
      instagram: 'https://www.instagram.com/dracoplatform/',
      youtube: 'https://www.youtube.com/@dracoplatform',
    },
    // Only a PNG exists for this mark, so it is used as a mask and takes the ink colour.
    icon: <span className="mask" style={{ '--src': `url(${dracoMark})` } as CSSProperties} />,
    cover: 'linear-gradient(155deg,#f58a86,#de4f4f)',
    ink: '#fff',
  },
]
