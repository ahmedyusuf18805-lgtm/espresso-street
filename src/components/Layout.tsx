import { useVisitTracking } from '../lib/track'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { PageFade } from './Motion'
import { Menu as MenuIcon, X } from 'lucide-react'
import { useSettings, CONTACT_EMAIL, INSTAGRAM_HANDLE, INSTAGRAM_URL, MAPS_URL, COMPANY, SHOP_LIVE } from '../lib/data'
import { useStatus } from '../lib/status'
import { cn } from '../lib/utils'
import { BasketButton, BasketDrawer } from './Basket'

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-baseline whitespace-nowrap font-display leading-none tracking-[.02em]', className)} aria-label="Espresso St">
      ESPRESSO
      <span className="ml-[.12em] font-marker text-[.78em] text-red underline decoration-[.08em] underline-offset-[.14em]" aria-hidden="true">
        ST
      </span>
    </span>
  )
}

export function Status({ className }: { className?: string }) {
  const st = useStatus(useSettings())
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-[14px]', st.open ? 'font-semibold text-espresso' : 'text-espresso-soft', className)}>
      <span className={cn('h-2 w-2 rounded-full', st.open ? 'bg-matcha' : st.label.startsWith('Closed') ? 'bg-red' : 'bg-espresso/25')} />
      {st.label}
    </span>
  )
}

const NAV = [
  { to: '/menu', label: 'Menu' },
  { to: '/#find', label: 'Find us' },
  { to: '/catering', label: 'Catering' },
  { to: '/story', label: 'Our story' },
  ...(SHOP_LIVE ? [{ to: '/shop', label: 'Shop' }] : []),
]

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()
  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 4)
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 bg-white transition-shadow', (scrolled || open) && 'shadow-[0_1px_0_#D9DDE1]')}>
      <div className="wrap flex h-[68px] items-center gap-8">
        <Link to="/" aria-label="Espresso St home">
          <Wordmark className="text-[30px]" />
        </Link>
        <Status className="hidden md:inline-flex" />
        <nav aria-label="Main" className="ml-auto hidden items-center gap-7 lg:flex">
          {NAV.map((n) =>
            n.to.includes('#') ? (
              <Link key={n.to} to={n.to} className="text-[16px] font-medium hover:text-red">
                {n.label}
              </Link>
            ) : (
              <NavLink key={n.to} to={n.to} className={({ isActive }) => cn('text-[16px] font-medium hover:text-red', isActive && 'text-red')}>
                {n.label}
              </NavLink>
            ),
          )}
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          {SHOP_LIVE && <BasketButton />}
        </div>
        <Link to="/catering#book" className="btn btn-red hidden h-10 px-5 text-[15px] lg:inline-flex">
          Book the van
        </Link>
        <button className="-mr-2 grid h-11 w-11 place-items-center lg:hidden" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? <X size={22} /> : <MenuIcon size={22} />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-x-0 bottom-0 top-[68px] z-40 flex flex-col bg-white lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.55, ease: [0.65, 0, 0.35, 1] }}
          >
            <nav aria-label="Mobile" className="wrap flex flex-1 flex-col justify-center gap-1">
              {[{ to: '/', label: 'Home' }, ...NAV].map((n, i) => (
                <motion.div key={n.to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                  <Link to={n.to} className="block py-2 font-display text-[52px] leading-none hover:text-red">
                    {n.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div className="wrap pb-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55, duration: 0.4 }}>
              <Status className="mb-4" />
              <Link to="/catering#book" className="btn btn-red h-14 w-full text-[17px]">
                Book the van
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

function Footer() {
  const s = useSettings()
  const h = (x: string) => x.replace(' - ', '–')
  return (
    <footer className="bg-espresso text-white/75">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Wordmark className="text-[52px] text-white" />
          <p className="mt-4 max-w-[34ch] text-[15px]">Specialty coffee and iced cans from a rebuilt Citroën HY, based in Leicester.</p>
        </div>
        <div className="text-[15px]">
          <h2 className="mb-3 font-semibold text-white">Find us</h2>
          <p>{s.permanent_location}</p>
          <p>Saturday {h(s.sat_hours)}</p>
          <p>Sunday {h(s.sun_hours)}</p>
          <a href={MAPS_URL} target="_blank" rel="noreferrer" className="mt-2 inline-block text-white underline underline-offset-4">
            Get directions
          </a>
        </div>
        <div className="flex flex-col gap-1 text-[15px]">
          <h2 className="mb-2 font-semibold text-white">Visit</h2>
          <Link to="/menu" className="hover:text-white">Menu</Link>
          <Link to="/catering" className="hover:text-white">Event catering</Link>
          {SHOP_LIVE && <Link to="/shop" className="hover:text-white">Shop</Link>}
          <Link to="/story" className="hover:text-white">Our story</Link>
          <Link to="/privacy" className="hover:text-white">Privacy</Link>
        </div>
        <div className="flex flex-col gap-1 text-[15px]">
          <h2 className="mb-2 font-semibold text-white">Contact</h2>
          <a href={`mailto:${CONTACT_EMAIL}`} className="break-all hover:text-white">{CONTACT_EMAIL}</a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="hover:text-white">Instagram {INSTAGRAM_HANDLE}</a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap justify-between gap-2 py-5 text-[13.6px] text-white/50">
          <span>
            © {new Date().getFullYear()} {COMPANY.name}
            {COMPANY.number ? `, registered in England and Wales no. ${COMPANY.number}` : ''}
          </span>
          <span>Leicester, UK</span>
        </div>
      </div>
    </footer>
  )
}

function RouteFade() {
  const { pathname } = useLocation()
  return (
    <PageFade k={pathname}>
      <Outlet />
    </PageFade>
  )
}

function ScrollManager() {
  useVisitTracking()
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const t = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 50)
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
      <Header />
      <main className="pt-[68px]">
        <RouteFade />
      </main>
      <Footer />
      <BasketDrawer />
    </>
  )
}
