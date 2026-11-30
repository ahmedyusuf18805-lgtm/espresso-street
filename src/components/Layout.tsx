import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Mail, MapPin, Menu as MenuIcon, X } from 'lucide-react'
import { Instagram } from './Icons'
import { Logo } from './Brand'
import { useSettings, CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL, MAPS_URL, COMPANY } from '../lib/data'
import { useStatus } from '../lib/status'
import { cn } from '../lib/utils'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/menu', label: 'Menu' },
  { to: '/#find', label: 'Find Us' },
  { to: '/catering', label: 'Event Catering' },
  { to: '/shop', label: 'Shop' },
]

export function StatusPill({ className }: { className?: string }) {
  const s = useSettings()
  const st = useStatus(s)
  return (
    <span
      role="status"
      className={cn(
        'inline-flex items-center gap-2 whitespace-nowrap rounded-full border-2 border-asphalt bg-white px-3 py-1 text-[12.5px] font-bold shadow-push-sm',
        className,
      )}
    >
      <span className="relative flex h-2.5 w-2.5">
        {st.open && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />}
        <span className={cn('relative inline-flex h-2.5 w-2.5 rounded-full', st.open ? 'bg-emerald-500' : st.label.startsWith('Closed') ? 'bg-red' : 'bg-zinc-300 ring-1 ring-zinc-400')} />
      </span>
      {st.label}
    </span>
  )
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10)
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b-2 backdrop-blur-md transition-colors',
          scrolled || open ? 'border-asphalt bg-cream/85' : 'border-transparent bg-cream/40',
        )}
      >
        <div className="wrap flex h-[72px] items-center gap-4">
          <Link to="/" aria-label="Espresso St home" className="shrink-0">
            <Logo className="text-[30px] sm:text-[34px]" />
          </Link>
          <StatusPill className="hidden sm:inline-flex" />
          <nav aria-label="Main" className="ml-auto hidden items-center gap-1 lg:flex">
            {LINKS.map((l) =>
              l.to.includes('#') ? (
                <Link key={l.to} to={l.to} className="rounded-full px-3 py-2 text-[14.5px] font-semibold hover:bg-asphalt/5">
                  {l.label}
                </Link>
              ) : (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    cn('rounded-full px-3 py-2 text-[14.5px] font-semibold hover:bg-asphalt/5', isActive && !hash && 'bg-asphalt text-cream hover:bg-asphalt')
                  }
                >
                  {l.label}
                </NavLink>
              ),
            )}
          </nav>
          <Link to="/catering#book" className="push push-red push-sm ml-2 hidden lg:inline-flex">
            Book Van for Event
          </Link>
          <button
            className="ml-auto grid h-11 w-11 place-items-center rounded-xl border-2 border-asphalt bg-white shadow-push-sm lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
        <div className="wrap -mt-1 pb-2 sm:hidden">
          <StatusPill />
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-x-0 top-[104px] z-40 border-b-2 border-asphalt bg-cream px-5 pb-6 pt-2 shadow-2xl sm:top-[72px] lg:hidden"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            {LINKS.map((l, i) => (
              <motion.div key={l.to} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                <Link to={l.to} className="flex items-center justify-between border-b border-asphalt/10 py-4 font-display text-[34px] leading-none">
                  {l.label} <span className="font-sans text-xl text-red">→</span>
                </Link>
              </motion.div>
            ))}
            <Link to="/catering#book" className="push push-red mt-5 w-full">
              Book Van for Event
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Footer() {
  const s = useSettings()
  const hrs = (h: string) => h.replace(' - ', '–')
  return (
    <footer className="relative overflow-hidden bg-asphalt pt-20 text-cream">
      <div className="halftone pointer-events-none absolute inset-0 text-white/[.04]" />
      <div className="wrap relative grid gap-12 pb-12 lg:grid-cols-[1.15fr_1fr]">
        {/* roadside sign */}
        <div className="flex flex-col items-start">
          <div className="relative rounded-[22px] border-4 border-[#2c2a27] bg-[#161514] px-7 pb-6 pt-5 shadow-[0_30px_60px_-20px_rgba(0,0,0,.8)]">
            <div className="absolute -top-3 left-6 right-6 flex justify-between">
              {Array.from({ length: 9 }).map((_, i) => (
                <span key={i} className="neon-bulb h-2.5 w-2.5 rounded-full bg-mustard" style={{ animationDelay: `${i * 0.18}s` }} />
              ))}
            </div>
            <p className="neon-text font-display text-[clamp(54px,8vw,92px)] leading-none tracking-[.03em] text-[#ffd9dc]">
              ESPRESSO <span className="font-marker text-[.8em]">ST</span>
            </p>
            <div className="mt-2 flex items-center gap-3">
              <span className="neon-amber inline-block rounded-md border-2 border-mustard/70 px-2.5 py-0.5 font-display text-xl tracking-[.18em] text-mustard">
                OPEN WEEKENDS
              </span>
              <span className="font-script text-2xl text-cream/70">coffee · cans · bakes</span>
            </div>
          </div>
          <div className="ml-12 h-16 w-3 bg-[#2c2a27]" />
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noreferrer"
            className="-mt-2 inline-flex items-center gap-2 rounded-full border-2 border-cream/20 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10"
          >
            <MapPin size={16} className="text-red" /> {s.permanent_location}, UK
          </a>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <h4 className="mb-3 font-display text-2xl tracking-wide text-white">Find us</h4>
            <p className="text-sm text-cream/70">Sat {hrs(s.sat_hours)}</p>
            <p className="text-sm text-cream/70">Sun {hrs(s.sun_hours)}</p>
            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-mustard hover:underline">
              Directions →
            </a>
          </div>
          <div>
            <h4 className="mb-3 font-display text-2xl tracking-wide text-white">Explore</h4>
            {[
              ['/menu', 'Menu'],
              ['/catering', 'Event catering'],
              ['/shop', 'Shop'],
              ['/#story', 'Our story'],
            ].map(([to, l]) => (
              <Link key={to} to={to} className="block py-0.5 text-sm text-cream/70 hover:text-white">
                {l}
              </Link>
            ))}
          </div>
          <div>
            <h4 className="mb-3 font-display text-2xl tracking-wide text-white">Say hello</h4>
            <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-2 break-all py-0.5 text-sm text-cream/70 hover:text-white">
              <Mail size={15} className="shrink-0" /> {CONTACT_EMAIL}
            </a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-0.5 text-sm text-cream/70 hover:text-white">
              <Instagram size={15} /> {INSTAGRAM_HANDLE}
            </a>
          </div>
        </div>
      </div>
      <div className="corrugated h-3 bg-red" />
      <div className="bg-red">
        <div className="wrap flex flex-wrap items-center justify-between gap-2 py-4 text-[12.5px] font-semibold text-white/90">
          <span>
            © {new Date().getFullYear()} {COMPANY.name}
            {COMPANY.number ? ` · Registered in England & Wales No. ${COMPANY.number}` : ''}
          </span>
          <span>Leicester born · Catering UK-wide</span>
        </div>
      </div>
    </footer>
  )
}

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60)
      return () => window.clearTimeout(t)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function Layout() {
  return (
    <>
      <ScrollManager />
      <Navbar />
      <main className="pt-[104px] sm:pt-[72px]">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
