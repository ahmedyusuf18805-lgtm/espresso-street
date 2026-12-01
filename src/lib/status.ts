import { useEffect, useState } from 'react'
import type { Settings } from './data'

export type Status = { open: boolean; label: string; emoji: string }

const toMin = (t: string) => {
  const [h, m] = t.trim().split(':').map(Number)
  return h * 60 + (m || 0)
}
const range = (r: string) => {
  const [a, b] = r.split(/[-–]/)
  return a && b ? [toMin(a), toMin(b)] : null
}

/** Day + minutes in UK time, wherever the visitor is. */
export function ukNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '0'
  return { day: get('weekday'), mins: Number(get('hour')) * 60 + Number(get('minute')) }
}

export function getStatus(s: Settings, date = new Date()): Status {
  if (s.is_open_override === false) return { open: false, emoji: '🔴', label: s.status_banner || 'Closed today' }
  if (s.is_open_override === true) return { open: true, emoji: '🟢', label: s.status_banner || 'Open at Victoria Park' }
  const { day, mins } = ukNow(date)
  const sat = range(s.sat_hours)
  const sun = range(s.sun_hours)
  const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
  const today = day === 'Sat' ? sat : day === 'Sun' ? sun : null
  if (today && mins >= today[0] && mins < today[1]) return { open: true, emoji: '🟢', label: `Open now · until ${hhmm(today[1])}` }
  if (today && mins < today[0]) return { open: false, emoji: '⚪', label: `Opens today at ${hhmm(today[0])}` }
  if (day === 'Sat' && sun) return { open: false, emoji: '⚪', label: `Next open tomorrow at ${hhmm(sun[0])}` }
  if (day === 'Fri' && sat) return { open: false, emoji: '⚪', label: `Next open tomorrow at ${hhmm(sat[0])}` }
  if (sat) return { open: false, emoji: '⚪', label: `Next open Saturday at ${hhmm(sat[0])}` }
  return { open: false, emoji: '⚪', label: 'See you this weekend' }
}

export function useStatus(s: Settings) {
  const [st, set] = useState(() => getStatus(s))
  useEffect(() => {
    set(getStatus(s))
    const t = window.setInterval(() => set(getStatus(s)), 60_000)
    return () => window.clearInterval(t)
  }, [s])
  return st
}
