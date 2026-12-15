import { getLocale, locales, localizeHref, deLocalizeHref } from '../paraglide/runtime.js'
import * as m from '../paraglide/messages.js'

type Locale = (typeof locales)[number]

export default function LocaleSwitch() {
  const current = getLocale()

  function switchTo(locale: Locale) {
    if (locale === current) return
    const cleanPath = deLocalizeHref(window.location.pathname)
    window.location.assign(localizeHref(cleanPath, { locale }))
  }

  return (
    <div className="locales" role="group" aria-label={m.language_label()}>
      {locales.map((locale) => (
        <button key={locale} lang={locale} aria-pressed={locale === current} onClick={() => switchTo(locale)}>
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
