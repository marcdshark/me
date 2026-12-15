import { useEffect } from 'react'
import { Outlet, createRootRoute } from '@tanstack/react-router'
import Header from '../components/Header'
import PrismBackground from '../components/PrismBackground'
import LocaleSwitch from '../components/LocaleSwitch'
import { getLocale } from '../paraglide/runtime.js'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  const locale = getLocale()

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  return (
    <>
      <PrismBackground />
      <Header />
      <main>
        <Outlet />
      </main>
      <footer className="site-foot">
        <span>© {new Date().getFullYear()} marcdshark</span>
        <LocaleSwitch />
      </footer>
    </>
  )
}
