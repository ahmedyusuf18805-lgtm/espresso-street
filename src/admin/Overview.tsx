import { useCallback, useEffect, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, RefreshCw } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { cn, gbp } from '../lib/utils'
import { Panel } from './ui'

type Row = { day: string; visitors: number; views: number; sales: number }
type Metrics = {
  range_days: number
  active_now: number
  active_pages: { path: string }[]
  visitors: number
  visitors_prev: number
  views: number
  views_prev: number
  daily: Row[]
  top_pages: { path: string; views: number }[]
  sources: { source: string; visitors: number }[]
  devices: { device: string; visitors: number }[]
  sales: number
  sales_prev: number
  orders: number
  orders_prev: number
  top_products: { name: string; qty: number; revenue: number }[]
  enquiries: number
  enquiries_prev: number
  enquiries_new: number
  bookings: number
  upcoming_events: number
}

// Card payments write orders once Stripe is connected (see Checkout.tsx).
const PAYMENTS_ON = false

const RANGES = [
  { days: 1, label: 'Today', prev: 'yesterday' },
  { days: 7, label: '7 days', prev: 'the 7 days before' },
  { days: 30, label: '30 days', prev: 'the 30 days before' },
] as const

const PAGE_NAMES: Record<string, string> = {
  '/': 'Home',
  '/menu': 'Menu',
  '/catering': 'Catering',
  '/shop': 'Shop',
  '/checkout': 'Checkout',
  '/story': 'Our story',
}
const pageName = (p: string) => PAGE_NAMES[p] ?? p
const num = (n: number) => Number(n).toLocaleString('en-GB')
const shortDay = (d: string, long = false) =>
  new Date(d.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' })

function Change({ now, prev, label }: { now: number; prev: number; label: string }) {
  if (!prev && !now) return <p className="mt-2 text-[13.5px] text-espresso-soft">Nothing yet</p>
  if (!prev) return <p className="mt-2 text-[13.5px] text-espresso-soft">None {label}</p>
  const pct = Math.round(((now - prev) / prev) * 100)
  const up = pct >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <p className="mt-2 text-[13.5px] text-espresso-soft">
      <Icon size={15} aria-hidden="true" className="-mt-0.5 mr-0.5 inline text-espresso" />
      <span className="font-semibold text-espresso">{up ? '+' : ''}{pct}%</span> vs {label}
    </p>
  )
}

function Tile({ label, value, children, className }: { label: string; value: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-md border border-steel-line bg-white p-4 sm:p-5', className)}>
      <p className="text-[14px] font-semibold text-espresso-soft">{label}</p>
      <p className="display mt-1 text-[38px] leading-none tabular-nums sm:text-[46px]">{value}</p>
      {children}
    </div>
  )
}

/** Visitors per day: one series, so no legend; hover or focus a column for the full day. */
function DailyChart({ rows }: { rows: Row[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const max = Math.max(1, ...rows.map((r) => r.visitors))
  const step = max <= 5 ? 1 : max <= 10 ? 2 : max <= 25 ? 5 : max <= 50 ? 10 : Math.ceil(max / 4 / 10) * 10
  const top = Math.ceil(max / step) * step
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step)
  const H = 200
  const labelEvery = rows.length > 14 ? 7 : rows.length > 8 ? 2 : 1
  const h = hover !== null ? rows[hover] : null

  return (
    <div className="relative">
      <div className="flex gap-3">
        {/* y axis */}
        <div className="relative w-8 shrink-0 text-right text-[12px] tabular-nums text-espresso-soft" style={{ height: H }} aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: H - (t / top) * H }}>
              {num(t)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          {/* gridlines */}
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 h-px bg-steel-line" style={{ top: H - (t / top) * H }} aria-hidden="true" />
          ))}
          <ol className="relative flex items-end" style={{ height: H }} aria-label="Visitors per day">
            {rows.map((r, i) => (
              <li
                key={r.day}
                tabIndex={0}
                className="group flex h-full flex-1 cursor-default items-end justify-center outline-none"
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`${shortDay(r.day, true)}: ${r.visitors} visitors, ${r.views} page views`}
              >
                <div
                  className={cn('w-full max-w-[24px] rounded-t-[4px] bg-red transition-opacity', hover !== null && hover !== i && 'opacity-40', 'group-focus-visible:ring-2 group-focus-visible:ring-espresso group-focus-visible:ring-offset-2')}
                  style={{ height: r.visitors ? Math.max(3, (r.visitors / top) * H) : 0, marginInline: 1 }}
                />
              </li>
            ))}
          </ol>
          {/* x axis labels */}
          <div className="mt-2 flex text-[12px] text-espresso-soft" aria-hidden="true">
            {rows.map((r, i) => (
              <span key={r.day} className="flex flex-1 justify-center whitespace-nowrap tabular-nums">
                {rows.length <= 8 ? new Date(r.day.slice(0, 10) + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short' }) : (rows.length - 1 - i) % labelEvery === 0 ? shortDay(r.day) : ''}
              </span>
            ))}
          </div>
          {h && hover !== null && (
            <div
              role="status"
              className="pointer-events-none absolute -top-2 z-10 w-max -translate-x-1/2 -translate-y-full rounded-md bg-espresso px-3 py-2 text-[13px] text-white shadow-lg"
              style={{ left: `${((hover + 0.5) / rows.length) * 100}%` }}
            >
              <p className="font-semibold">{shortDay(h.day, true)}</p>
              <p>
                {num(h.visitors)} visitors · {num(h.views)} page views
              </p>
              {PAYMENTS_ON && <p>{gbp(Number(h.sales))} sales</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Ranked list with a thin proportion bar, for pages, sources, devices and products. */
function Ranked({ title, rows, empty }: { title: string; rows: { label: string; value: number; display?: string }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <div className="rounded-md border border-steel-line bg-white p-5">
      <h2 className="text-[17px] font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-[14px] text-espresso-soft">{empty}</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-3 text-[14.5px]">
                <span className="truncate">{r.label}</span>
                <span className="font-semibold tabular-nums">{r.display ?? num(r.value)}</span>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-steel" aria-hidden="true">
                <div className="h-full rounded-full bg-espresso" style={{ width: `${(r.value / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export function OverviewPanel() {
  const [days, setDays] = useState<1 | 7 | 30>(7)
  const [m, setM] = useState<Metrics | null>(null)
  const [err, setErr] = useState('')
  const [updated, setUpdated] = useState<Date | null>(null)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase!.rpc('admin_overview', { range_days: days })
    setLoading(false)
    if (error) return setErr('Couldn’t load the numbers. Check your connection and press Refresh.')
    setErr('')
    setM(data as Metrics)
    setUpdated(new Date())
  }, [days])

  useEffect(() => {
    load()
    const t = window.setInterval(() => document.visibilityState === 'visible' && load(), 30_000)
    return () => window.clearInterval(t)
  }, [load])

  const range = RANGES.find((r) => r.days === days)!
  const aov = m && m.orders ? m.sales / m.orders : 0

  return (
    <Panel
      title="Overview"
      intro="How the website and the business are doing. Visitor numbers update every 30 seconds."
      action={
        <div className="flex items-center gap-3">
          <div role="radiogroup" aria-label="Date range" className="flex rounded-md border border-steel-line bg-white p-1">
            {RANGES.map((r) => (
              <button
                key={r.days}
                role="radio"
                aria-checked={days === r.days}
                onClick={() => setDays(r.days)}
                className={cn('rounded px-3.5 py-1.5 text-[14px] font-semibold', days === r.days ? 'bg-espresso text-white' : 'text-espresso-soft hover:text-espresso')}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={load} className="btn btn-line h-10 gap-2 px-3 text-[14px]" aria-label="Refresh numbers">
            <RefreshCw size={15} className={cn(loading && 'animate-spin')} aria-hidden="true" />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      }
    >
      {err && <p role="alert" className="mb-6 rounded-md bg-red/10 px-4 py-3 text-[14.5px] text-red-deep">{err}</p>}

      {!m ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-[132px] animate-pulse rounded-md bg-white/70" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {/* live */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md bg-espresso px-5 py-4 text-white">
            <p className="flex items-center gap-3 text-[17px]">
              <span className="relative flex h-3 w-3" aria-hidden="true">
                {m.active_now > 0 && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-matcha opacity-60" />}
                <span className={cn('relative inline-flex h-3 w-3 rounded-full', m.active_now > 0 ? 'bg-matcha' : 'bg-white/30')} />
              </span>
              <span>
                <span className="font-semibold tabular-nums">{num(m.active_now)}</span> {m.active_now === 1 ? 'person' : 'people'} on the site right now
              </span>
            </p>
            {m.active_pages.length > 0 && (
              <p className="text-[14.5px] text-white/70">
                Looking at: {[...new Set(m.active_pages.map((p) => pageName(p.path)))].join(', ')}
              </p>
            )}
            {updated && <p className="ml-auto text-[13px] text-white/50">Updated {updated.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</p>}
          </div>

          {/* headline numbers */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <Tile label="Sales" value={gbp(Number(m.sales))}>
              {PAYMENTS_ON ? <Change now={Number(m.sales)} prev={Number(m.sales_prev)} label={range.prev} /> : <p className="mt-2 text-[13.5px] text-espresso-soft">Starts when card payments are switched on</p>}
            </Tile>
            <Tile label="Orders" value={num(m.orders)}>
              <p className="mt-2 text-[13.5px] text-espresso-soft">{m.orders ? `${gbp(aov)} average order` : 'Shop orders appear here'}</p>
            </Tile>
            <Tile label="Visitors" value={num(m.visitors)}>
              <Change now={m.visitors} prev={m.visitors_prev} label={range.prev} />
            </Tile>
            <Tile label="Page views" value={num(m.views)}>
              <Change now={m.views} prev={m.views_prev} label={range.prev} />
            </Tile>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            <Tile label="Catering enquiries" value={num(m.enquiries)}>
              {m.enquiries_new > 0 ? (
                <a href="#leads" className="link mt-2 inline-block text-[13.5px]">
                  {m.enquiries_new} waiting for a reply
                </a>
              ) : (
                <p className="mt-2 text-[13.5px] text-espresso-soft">All replied to</p>
              )}
            </Tile>
            <Tile label="Events booked" value={num(m.bookings)}>
              <p className="mt-2 text-[13.5px] text-espresso-soft">Enquiries marked as booked</p>
            </Tile>
            <Tile label="Upcoming pop-ups" value={num(m.upcoming_events)} className="col-span-2 sm:col-span-1">
              <a href="#events" className="link mt-2 inline-block text-[13.5px]">
                Manage pop-ups
              </a>
            </Tile>
          </div>

          {/* chart */}
          {days > 1 && (
            <div className="rounded-md border border-steel-line bg-white p-5 pt-12">
              <h2 className="-mt-7 mb-8 text-[17px] font-semibold">Visitors per day</h2>
              <DailyChart rows={m.daily} />
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
            <Ranked title="Most viewed pages" empty="No visits yet." rows={m.top_pages.map((r) => ({ label: pageName(r.path), value: Number(r.views) }))} />
            <Ranked title="Where visitors come from" empty="No visits yet." rows={m.sources.map((r) => ({ label: r.source, value: Number(r.visitors) }))} />
            <Ranked
              title="Devices"
              empty="No visits yet."
              rows={m.devices.map((r) => ({ label: r.device[0].toUpperCase() + r.device.slice(1), value: Number(r.visitors) }))}
            />
            <Ranked
              title="Best sellers"
              empty={PAYMENTS_ON ? 'No sales in this period.' : 'Best sellers appear once card payments are on.'}
              rows={m.top_products.map((r) => ({ label: `${r.name} × ${r.qty}`, value: Number(r.revenue), display: gbp(Number(r.revenue)) }))}
            />
          </div>
        </div>
      )}
    </Panel>
  )
}
