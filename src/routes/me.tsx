import { createFileRoute, redirect } from '@tanstack/react-router'

// The site is one page now; old /me links land on the about section.
export const Route = createFileRoute('/me')({
  beforeLoad: () => {
    throw redirect({ to: '/', hash: 'about' })
  },
})
