import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import ProjectStage from '../components/ProjectStage'
import About from '../components/About'
import { DailyStreak, ModeBar, type Mode } from '../components/Daily'

export const Route = createFileRoute('/')({
  component: HomeComponent,
})

function HomeComponent() {
  // Links shared on social media can open straight on the dailies with /#daily.
  const [mode, setMode] = useState<Mode>(() => (window.location.hash === '#daily' ? 'daily' : 'projects'))
  const bar = <ModeBar mode={mode} onChange={setMode} />

  return (
    <>
      {mode === 'projects' ? (
        <ProjectStage stageExtra={bar} />
      ) : (
        <section className="daily-stage" id="work">
          {bar}
          <DailyStreak />
        </section>
      )}
      <About />
    </>
  )
}
