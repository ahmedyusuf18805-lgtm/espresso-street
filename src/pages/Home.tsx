import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CalendarDays, MapPin, Navigation } from 'lucide-react'
import { Instagram } from '../components/Icons'
import Hero from '../components/Hero'
import CanShowcase from '../components/CanShowcase'
import { Eyebrow, Sticker } from '../components/Brand'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, MAPS_URL, useEvents, useSettings } from '../lib/data'
import { ukNow } from '../lib/status'
import { cn } from '../lib/utils'

const rise = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { type: 'spring', stiffness: 160, damping: 22 },
} as const

function Polaroid({ src, caption, rotate = 0, className, video, aspect = 'aspect-[4/3]' }: { src: string; caption: string; rotate?: number; className?: string; video?: string; aspect?: string }) {
  return (
    <motion.figure
      className={cn('polaroid relative', className)}
      style={{ rotate }}
      whileHover={{ rotate: 0, scale: 1.03, zIndex: 5 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      {video ? (
        <video src={video} poster={src} autoPlay muted loop playsInline className={cn(aspect, "w-full object-cover")} />
      ) : (
        <img src={src} alt={caption} loading="lazy" className={cn(aspect, "w-full object-cover")} />
      )}
      <figcaption className="polaroid-caption">{caption}</figcaption>
    </motion.figure>
  )
}

/* ---------------- Find the van ---------------- */
function RetroMap() {
  return (
    <a
      href={MAPS_URL}
      target="_blank"
      rel="noreferrer"
      aria-label="Get directions to Victoria Park Road on Google Maps"
      className="group relative block overflow-hidden rounded-[28px] border-[3px] border-asphalt bg-[#f1e6d2] shadow-[8px_8px_0_0_#111]"
    >
      <svg viewBox="0 0 600 420" className="block h-auto w-full" aria-hidden="true">
        <defs>
          <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.3" fill="#111" opacity=".08" />
          </pattern>
        </defs>
        <rect width="600" height="420" fill="url(#dots)" />
        {/* park */}
        <path d="M330 60 Q470 70 540 170 Q580 260 540 360 L360 380 Q300 260 330 60Z" fill="#b9d39a" stroke="#111" strokeWidth="3" />
        {[[420, 150], [470, 240], [400, 300], [500, 300], [380, 200]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="13" fill="#7fa75a" stroke="#111" strokeWidth="2.5" />
            <rect x="-2" y="10" width="4" height="10" fill="#111" />
          </g>
        ))}
        <text x="455" y="345" textAnchor="middle" fontFamily="Caveat" fontWeight="700" fontSize="30" fill="#2f4a1d">Victoria Park</text>
        {/* roads */}
        <g fill="none" strokeLinecap="round">
          <path d="M-20 300 Q200 240 330 170 T640 40" stroke="#111" strokeWidth="34" />
          <path d="M-20 300 Q200 240 330 170 T640 40" stroke="#fdfbf7" strokeWidth="26" />
          <path d="M-20 300 Q200 240 330 170 T640 40" stroke="#EBB338" strokeWidth="2.5" strokeDasharray="14 12" />
          <path d="M150 -20 L250 440" stroke="#111" strokeWidth="24" />
          <path d="M150 -20 L250 440" stroke="#fdfbf7" strokeWidth="17" />
          <path d="M-20 110 L330 150" stroke="#111" strokeWidth="18" />
          <path d="M-20 110 L330 150" stroke="#fdfbf7" strokeWidth="12" />
        </g>
        <text x="60" y="278" fontFamily="Bebas Neue" fontSize="20" letterSpacing="2" fill="#111" transform="rotate(-16 60 278)">VICTORIA PARK ROAD</text>
        {/* compass */}
        <g transform="translate(70 360)">
          <circle r="26" fill="#fdfbf7" stroke="#111" strokeWidth="3" />
          <path d="M0 -18 L7 4 L0 0 L-7 4Z" fill="#D91A2A" />
          <text y="-30" textAnchor="middle" fontFamily="Bebas Neue" fontSize="16">N</text>
        </g>
      </svg>
      {/* bouncing pin */}
      <motion.div
        className="absolute left-[53%] top-[22%] -translate-x-1/2"
        animate={{ y: [0, -18, 0] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
      >
        <svg width="56" height="72" viewBox="0 0 56 72" aria-hidden="true">
          <path d="M28 70 C10 46 3 36 3 25 a25 25 0 0 1 50 0 c0 11 -7 21 -25 45z" fill="#D91A2A" stroke="#111" strokeWidth="3" />
          <circle cx="28" cy="25" r="9" fill="#fdfbf7" stroke="#111" strokeWidth="3" />
        </svg>
      </motion.div>
      <motion.span
        className="absolute left-[53%] top-[39%] h-3 w-10 -translate-x-1/2 rounded-full bg-black/25 blur-[2px]"
        animate={{ scaleX: [1, 0.6, 1], opacity: [0.5, 0.25, 0.5] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
      />
      <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border-2 border-asphalt bg-white px-4 py-2 text-sm font-bold shadow-push-sm transition group-hover:bg-mustard">
        <Navigation size={15} /> Tap for directions
      </span>
    </a>
  )
}

function FindTheVan() {
  const s = useSettings()
  const events = useEvents()
  const { day } = ukNow()
  const rows: [string, string, string][] = [
    ['Sat', 'Saturday', s.sat_hours],
    ['Sun', 'Sunday', s.sun_hours],
  ]
  const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

  return (
    <section id="find" className="relative py-24 sm:py-32">
      <div className="wrap grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <motion.div {...rise}>
          <Eyebrow>Find the van</Eyebrow>
          <h2 className="h-display text-[clamp(48px,5.4vw,84px)]">
            Every weekend on
            <br />
            <span className="text-red">Victoria Park Road</span>
          </h2>
          <p className="mt-4 flex max-w-md items-start gap-2 text-ink-muted">
            <MapPin size={18} className="mt-1 shrink-0 text-red" />
            {s.permanent_location}, near the London Road roundabout and the University of Leicester.
          </p>

          <div className="mt-7 overflow-hidden rounded-2xl border-[3px] border-asphalt bg-white shadow-[6px_6px_0_0_#111]">
            <div className="corrugated h-3 bg-red" />
            {rows.map(([k, label, h]) => (
              <div key={k} className={cn('flex items-center justify-between border-b-2 border-dashed border-asphalt/15 px-5 py-4 last:border-0', day === k && 'bg-mustard/25')}>
                <span className="flex items-center gap-3 font-display text-[28px] leading-none">
                  {label}
                  {day === k && <span className="rounded-full bg-red px-2 py-0.5 font-sans text-[11px] font-bold uppercase tracking-wider text-white">Today</span>}
                </span>
                <span className="script text-[32px] text-red">{h.replace(' - ', ' – ')}</span>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-col gap-4 sm:flex-row">
            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="push push-red">
              Get Directions on Google Maps <ArrowRight size={18} />
            </a>
          </div>
        </motion.div>

        <motion.div {...rise} transition={{ ...rise.transition, delay: 0.1 }} className="relative">
          <RetroMap />
          <div className="absolute -right-3 -top-6 hidden sm:block">
            <Sticker color="mustard" rotate={10} size={110}>
              WEEKENDS
              <br />
              ONLY
            </Sticker>
          </div>
        </motion.div>
      </div>

      {/* pop-ups */}
      <div className="wrap mt-20">
        <motion.div {...rise} className="rounded-[28px] border-[3px] border-asphalt bg-cream-2 p-6 sm:p-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h3 className="h-display flex items-center gap-3 text-[40px]">
              <CalendarDays className="text-red" size={30} /> Upcoming pop-ups &amp; shows
            </h3>
            <span className="script text-[26px] text-ink-muted">car meets · festivals · rallies</span>
          </div>
          {events === null ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-asphalt/5" />
              ))}
            </div>
          ) : events.length === 0 ? (
            <p className="rounded-2xl border-2 border-dashed border-asphalt/25 bg-white/60 px-5 py-6 text-ink-muted">
              No extra dates announced yet. You’ll find us at Victoria Park every weekend, and new pop-ups land on{' '}
              <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="font-bold text-red underline-offset-4 hover:underline">
                {INSTAGRAM_HANDLE}
              </a>{' '}
              first.
            </p>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((e, i) => (
                <motion.li
                  key={e.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06, type: 'spring', stiffness: 260, damping: 20 }}
                  className="flex gap-4 rounded-2xl border-2 border-asphalt bg-white p-4 shadow-push-sm"
                >
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-red text-center font-display leading-none text-white">
                    <span className="text-[13px] tracking-wider">{fmt(e.event_date).split(' ')[0]}</span>
                    <span className="text-[28px]">{fmt(e.event_date).split(' ')[1]}</span>
                    <span className="text-[13px] tracking-wider">{fmt(e.event_date).split(' ')[2]}</span>
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold leading-tight">{e.title}</p>
                    <p className="text-sm text-ink-muted">{e.location}</p>
                    {e.start_time && (
                      <p className="text-sm text-ink-muted">
                        {e.start_time}
                        {e.end_time ? `–${e.end_time}` : ''}
                      </p>
                    )}
                    {e.maps_url && (
                      <a href={e.maps_url} target="_blank" rel="noreferrer" className="text-sm font-bold text-red">
                        Directions →
                      </a>
                    )}
                  </div>
                </motion.li>
              ))}
            </ol>
          )}
        </motion.div>
      </div>
    </section>
  )
}

/* ---------------- Story ---------------- */
function Story() {
  return (
    <section id="story" className="relative overflow-hidden bg-cream-2 py-24 sm:py-32">
      <div className="halftone pointer-events-none absolute inset-y-0 right-0 w-1/2 text-asphalt/[.06]" />
      <div className="wrap relative grid items-center gap-16 lg:grid-cols-[1fr_1fr]">
        <motion.div {...rise}>
          <Eyebrow>Our story</Eyebrow>
          <h2 className="h-display text-[clamp(52px,6.6vw,92px)]">
            Two apprentices
            <br />
            &amp; one <span className="text-red">French classic</span>
          </h2>
          <div className="mt-6 space-y-4 text-[17px] leading-relaxed text-ink-muted">
            <p className="text-[19px] font-medium text-asphalt">
              Espresso St started with Ahmed and Hussain: two 20-year-old apprentices with a passion for coffee and mechanics.
            </p>
            <p>
              We bought a classic Citroën HY and rebuilt it with our own hands, then fitted it with proper commercial kit: a La Marzocco
              Linea Mini, a Mahlkönig grinder and an off-grid battery system, so the van runs silent and clean.
            </p>
            <p>Now it’s Leicester’s little red coffee van, parked up every weekend and out on the road for events.</p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {['La Marzocco Linea Mini', 'Mahlkönig grinder', 'Silent battery power'].map((t) => (
              <span key={t} className="rounded-full border-2 border-asphalt bg-white px-4 py-1.5 text-sm font-bold shadow-push-sm">
                {t}
              </span>
            ))}
          </div>
        </motion.div>

        <div className="relative mx-auto h-[520px] w-full max-w-[540px] sm:h-[600px]">
          <motion.div {...rise} className="absolute left-0 top-0 z-[1] w-[74%]">
            <Polaroid src="/media/van-side.webp" caption="Hatch up, ready to pour" rotate={-4} />
          </motion.div>
          <motion.div {...rise} transition={{ ...rise.transition, delay: 0.12 }} className="absolute bottom-0 right-0 z-[2] w-[46%]">
            <Polaroid src="/media/van-sky.webp" caption="Rebuilt by hand" rotate={6} aspect="aspect-[3/4]" />
          </motion.div>
          <motion.div {...rise} transition={{ ...rise.transition, delay: 0.24 }} className="absolute bottom-4 left-[4%] z-[3] w-[38%]">
            <Polaroid src="/media/cans-counter.webp" caption="Fresh off the counter" rotate={-3} aspect="aspect-[3/4]" />
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Catering teaser ---------------- */
function CateringTeaser() {
  const tags = ['Weddings', 'Car shows & supercar meets', 'Brand activations', 'Corporate days', 'Private parties']
  return (
    <section className="py-24 sm:py-32">
      <div className="wrap">
        <motion.div {...rise} className="relative overflow-hidden rounded-[36px] border-[3px] border-asphalt bg-red text-white shadow-[10px_10px_0_0_#111]">
          <div className="halftone pointer-events-none absolute inset-0 text-black/[.12]" />
          <div className="relative grid items-center gap-10 p-7 sm:p-12 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <Eyebrow className="text-mustard">Event hire &amp; catering</Eyebrow>
              <h2 className="h-display text-[clamp(52px,6.4vw,92px)]">Bring the van to your event</h2>
              <p className="mt-4 max-w-lg text-white/85">
                Fully self-sufficient with silent onboard battery power: no loud or smelly generators. We travel across the Midlands and the
                whole UK.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span key={t} className="rounded-full bg-black/20 px-3 py-1.5 text-[13px] font-bold">
                    {t}
                  </span>
                ))}
              </div>
              <motion.div className="mt-8 inline-block" whileHover={{ rotate: -2, scale: 1.04 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }}>
                <Link to="/catering" className="push push-mustard">
                  Get a Quote <ArrowRight size={18} />
                </Link>
              </motion.div>
            </div>
            <div className="relative mx-auto w-full max-w-[460px] pb-6">
              <Polaroid src="/media/van-event.webp" caption="Serving the crowd" rotate={4} className="ml-auto w-[88%] text-asphalt" aspect="aspect-[16/10]" />
              <div className="relative -mt-24 w-[40%] sm:-mt-40">
                <Polaroid src="/media/cans-reel.jpg" video="/media/cans-reel.mp4" caption="Sealed & served" rotate={-7} className="text-asphalt" aspect="aspect-[4/5]" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ---------------- Instagram wall ---------------- */
const WALL = [
  { src: '/media/cans-bench.webp', alt: 'Three Espresso St cans on a bench by the van' },
  { src: '/media/can-night-1.webp', alt: 'Matcha can held up against the van at night' },
  { src: '/media/cans-stack.webp', alt: 'Stack of three cans: Spanish latte, white chocolate matcha, iced mocha' },
  { src: '/media/van-sky.webp', alt: 'The red Citroën HY under a blue sky' },
  { src: '/media/can-night-2.webp', alt: 'Iced latte can at night' },
  { src: '/media/cans-reel.jpg', alt: 'Cans lined up on the counter', video: '/media/cans-reel.mp4' },
  { src: '/media/can-night-3.webp', alt: 'Mocha matcha can at night' },
  { src: '/media/cans-counter.webp', alt: 'Iced lattes on the van counter' },
]

function InstaWall() {
  return (
    <section className="bg-asphalt py-24 text-cream sm:py-32">
      <div className="wrap">
        <motion.div {...rise} className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow className="text-mustard">Follow along</Eyebrow>
            <h2 className="h-display text-[clamp(52px,6.6vw,92px)]">{INSTAGRAM_HANDLE}</h2>
          </div>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="push push-red">
            <Instagram size={18} /> Follow on Instagram
          </a>
        </motion.div>
        <div className="columns-2 gap-4 md:columns-3 lg:columns-4 [&>*]:mb-4">
          {WALL.map((w, i) => (
            <motion.a
              key={w.src}
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              aria-label={`${w.alt} on Instagram`}
              className="group relative block break-inside-avoid overflow-hidden rounded-2xl"
              initial={{ opacity: 0, y: 30, rotate: i % 2 ? 2 : -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ type: 'spring', stiffness: 220, damping: 22, delay: (i % 4) * 0.06 }}
            >
              {w.video ? (
                <video src={w.video} poster={w.src} autoPlay muted loop playsInline className="w-full transition duration-500 group-hover:scale-105" />
              ) : (
                <img src={w.src} alt={w.alt} loading="lazy" className="w-full transition duration-500 group-hover:scale-105" />
              )}
              <span className="absolute inset-0 grid place-items-center bg-red/0 opacity-0 transition group-hover:bg-red/60 group-hover:opacity-100">
                <Instagram size={34} />
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <CanShowcase />
      <FindTheVan />
      <Story />
      <CateringTeaser />
      <InstaWall />
    </>
  )
}
