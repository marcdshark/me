import { createFileRoute } from '@tanstack/react-router'
import ProjectStage from '../components/ProjectStage'
import About from '../components/About'

export const Route = createFileRoute('/')({
  component: HomeComponent,
})

function HomeComponent() {
  return (
    <>
      <ProjectStage />
      <About />
    </>
  )
}
