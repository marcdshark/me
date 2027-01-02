export const DAILY_REPO = 'https://github.com/marcdshark/daily'

/** Where a daily was posted. `github` is the post's folder in the daily repo. */
export type DailyLinkKey = 'github' | 'x' | 'linkedin' | 'instagram' | 'tiktok' | 'youtube'

interface DailyEntry {
  /** YYYY-MM-DD, the day it was posted */
  date: string
  title: string
  links: Partial<Record<DailyLinkKey, string>>
}

/** One entry per post, in any order. Add the social links as each post goes up. */
const ENTRIES: DailyEntry[] = [
  {
    date: '2027-01-01',
    title: 'Stop training on me, one switch at a time',
    links: {
      github: `${DAILY_REPO}/tree/main/27.01.01-notraining`,
      x: 'https://x.com/maarcdshark/status/2139173639266472114',
    },
  },
  {
    date: '2026-12-31',
    title: 'Draw your country from memory',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.31-draw`,
      x: 'https://x.com/maarcdshark/status/2138630904553840677',
    },
  },
  {
    date: '2026-12-30',
    title: 'A map of when Europe eats',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.30-dinner`,
      x: 'https://x.com/maarcdshark/status/2138354402310447256',
    },
  },
  {
    date: '2026-12-29',
    title: 'Opus 5.6 scans 1,905 zebras, then makes one beep',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.29-zebras`,
      x: 'https://x.com/maarcdshark/status/2137881133564284970',
    },
  },
  {
    date: '2026-12-28',
    title: 'Opus 5.6 buries your street in snow',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.28-snowplough`,
      x: 'https://x.com/maarcdshark/status/2137814553060884818',
    },
  },
  {
    date: '2026-12-27',
    title: 'Opus 5.6 goes from sunset slop to a knitting machine',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.27-slop`,
      x: 'https://x.com/maarcdshark/status/2137193776258961810',
    },
  },
  {
    date: '2026-12-26',
    title: 'Opus 5.6 finds the moment Christmas lights knot',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.26-tangled-lights`,
      x: 'https://x.com/maarcdshark/status/2136951143800746314',
    },
  },
  {
    date: '2026-12-25',
    title: 'Opus 5.6 runs Santa’s night for real',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.25-santas-night`,
      x: 'https://x.com/maarcdshark/status/2136607648963260697',
    },
  },
  {
    date: '2026-12-24',
    title: 'The US tax code goes in circles',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.24-tax-loop`,
      x: 'https://x.com/maarcdshark/status/2136194255014269396',
    },
  },
  {
    date: '2026-12-23',
    title: 'Opus 5.6 searches for a better way to load a dishwasher',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.23-dishwasher`,
      x: 'https://x.com/maarcdshark/status/2135840844963786963',
      linkedin: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7541607138515808256/',
    },
  },
  {
    date: '2026-12-22',
    title: 'How Qwen4-35B-A3B tells Santa from Satan',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.22-santa-satan`,
      x: 'https://x.com/maarcdshark/status/2135373021133066574',
      linkedin: 'https://www.linkedin.com/feed/update/urn:li:activity:7541139442632151040/',
    },
  },
  {
    date: '2026-12-21',
    title: 'A Wordle scorer the Rattle compiler had to prove',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.21-wordle`,
      x: 'https://x.com/maarcdshark/status/2135016778946215995',
      linkedin: 'https://www.linkedin.com/feed/update/urn:li:ugcPost:7540783017556901888/',
    },
  },
  {
    date: '2026-12-20',
    title: 'TLA-ts finds a potential bug in zustand',
    links: {
      github: `${DAILY_REPO}/tree/main/26.12.20-zustand`,
      x: 'https://x.com/maarcdshark/status/2134658094990848491',
      linkedin: 'https://www.linkedin.com/posts/marcquel_3-steps-thats-all-tla-ts-needed-to-find-activity-7540424281701249024-Wpd-',
    },
  },
]

export interface DailyPost extends DailyEntry {
  day: Date
}

const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const pad2 = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`

const sorted = [...ENTRIES].sort((a, b) => a.date.localeCompare(b.date))
export const DAILY_START = parse(sorted[0].date)

/** Newest first. */
export const DAILY_POSTS: DailyPost[] = sorted
  .map((e) => ({ ...e, day: parse(e.date) }))
  .reverse()

/** Days in a row ending with the latest post, as long as that post is from today or yesterday. */
export function currentStreak(today: Date) {
  const have = new Set(DAILY_POSTS.map((p) => p.date))
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (!have.has(dayKey(d))) d.setDate(d.getDate() - 1)
  let run = 0
  while (have.has(dayKey(d))) {
    run++
    d.setDate(d.getDate() - 1)
  }
  return run
}
