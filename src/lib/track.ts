import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from './supabase'

/*
  Privacy-friendly visit counting for the admin Overview.
  - A random id lives in memory for this tab only: no cookies, nothing stored on the device.
  - No IP address, name or full URL is recorded: just the page path, where the visitor came
    from (the site name only, e.g. instagram.com), and phone/tablet/desktop.
  - Only the live site is counted (not previews).
  - Skipped for automated browsers and for anyone with Do Not Track or Global Privacy Control on.
*/
const SESSION = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : null
let firstView = true

function enabled() {
  if (!supabase || !SESSION || typeof navigator === 'undefined') return false
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  // only count the real site, not preview links or local copies
  if (/localhost|127\.0\.0\.1|-git-|-[a-z0-9]{9}-espresso-st\.vercel\.app$/.test(location.hostname)) return false
  if (nav.webdriver || nav.globalPrivacyControl || nav.doNotTrack === '1') return false
  return !/bot|crawl|spider|preview|lighthouse/i.test(nav.userAgent)
}

function device() {
  const w = window.innerWidth
  return w < 640 ? 'mobile' : w < 1024 ? 'tablet' : 'desktop'
}

function referrer() {
  try {
    if (!document.referrer) return null
    const host = new URL(document.referrer).hostname.replace(/^www\./, '').replace(/^l\.|^lm\.|^m\./, '')
    return host && host !== location.hostname ? host.slice(0, 120) : null
  } catch {
    return null
  }
}

function send(kind: 'view' | 'ping', path: string) {
  const row = { session_id: SESSION, kind, path: path.slice(0, 200), device: device(), referrer: kind === 'view' && firstView ? referrer() : null }
  if (kind === 'view') firstView = false
  supabase!.from('site_visits').insert(row).then(
    () => {},
    () => {},
  )
}

/** Mount once inside the public site layout. */
export function useVisitTracking() {
  const { pathname } = useLocation()

  useEffect(() => {
    if (enabled()) send('view', pathname)
  }, [pathname])

  useEffect(() => {
    if (!enabled()) return
    // a check-in every minute while the tab is open and visible, so "on the site now" stays accurate
    const t = window.setInterval(() => {
      if (document.visibilityState === 'visible') send('ping', location.pathname)
    }, 60_000)
    return () => window.clearInterval(t)
  }, [])
}
