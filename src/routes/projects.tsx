import { createFileRoute, redirect } from '@tanstack/react-router'

// The site is one page now; old /projects links land on the projects section.
export const Route = createFileRoute('/projects')({
  beforeLoad: () => {
    throw redirect({ to: '/', hash: 'work' })
  },
})
