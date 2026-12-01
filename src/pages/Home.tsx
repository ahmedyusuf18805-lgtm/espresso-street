import { usePageMeta } from '../lib/meta'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CANS, INSTAGRAM_HANDLE, INSTAGRAM_URL, MAPS_URL, useEvents, useSettings } from '../lib/data'
import { ukNow } from '../lib/status'
import { cn, gbp } from '../lib/utils'
import { Status } from '../components/Layout'
import { Reveal, RevealHeading } from '../components/Motion'
import Polaroid from '../components/Polaroid'

const hrs = (h: string) => h.replace(' - ', '–')

/* ---------------- Hero ---------------- */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="wrap grid min-h-[calc(100svh-68px)] items-center gap-6 py-8 lg:grid-cols-2 lg:py-0">
        <div className="order-2 lg:order-1 lg:py-16">
          <h1 className="display anim-rise text-[52px] sm:text-[81px] lg:text-[72px] xl:text-[81px]" style={{ animationDelay: '.55s' }}>
            Craft coffee.
            <br />
            Iconic van.
            <br />
            Leicester born.
          </h1>
          <p className="lead anim-rise mt-6" style={{ animationDelay: '.7s' }}>
            Specialty coffee and sealed iced cans, served from the Citroën HY we rebuilt ourselves.
          </p>
          <div className="anim-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: '.8s' }}>
            <Link to="/catering#book" className="btn btn-red h-14 w-full px-8 text-[17px] sm:w-auto">
              Book the van
            </Link>
            <a href="#find" className="btn btn-line h-14 w-full px-7 text-[17px] sm:w-auto">
              Find the van
            </a>
          </div>
          <p className="anim-rise mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]" style={{ animationDelay: '.9s' }}>
            <Status className="text-[15px] lg:hidden" />
            <span className="text-espresso-soft">Every weekend on Victoria Park Road, Leicester</span>
          </p>
        </div>

        {/* the van "pulls up": the sketch drives in from the right, once */}
        <div className="relative order-1 -mr-5 sm:-mr-8 lg:order-2 lg:-mr-[max(2rem,calc((100vw-1200px)/2+2rem))]">
          <img
            src="/media/van-sketch.png"
            alt="Line drawing of the red Espresso St Citroën HY van with its serving hatch open"
            className="anim-drive ml-auto block h-auto w-full max-w-[340px] sm:max-w-[560px] lg:max-w-[820px]"
            width={820}
            height={765}
          />
        </div>
      </div>
    </section>
  )
}

/* ---------------- Drinks ---------------- */
function Drinks() {
  const cans = CANS.filter((c) => c.photo)
  return (
    <section className="bg-steel py-20 sm:py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <RevealHeading className="h2">Iced, layered, sealed</RevealHeading>
            <Reveal delay={0.1}><p className="lead mt-4">Our signature drinks come in clear cans, so you can see every layer before the first sip.</p></Reveal>
          </div>
          <Reveal delay={0.2}>
            <Link to="/menu" className="link">
              See the full menu
            </Link>
          </Reveal>
        </div>
        <ul className="-mx-5 mt-12 flex snap-x snap-mandatory scroll-pl-5 gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {cans.map((c, i) => (
            <Reveal as="li" delay={i * 0.1} key={c.name} className="w-[70vw] shrink-0 snap-start py-3 sm:w-auto">
              <Polaroid tilt={[-1.5, 1.2, -0.8, 1.6][i % 4]} caption={<h3>{c.name}</h3>}>
                <div className="aspect-[4/5] bg-[#1c1512] py-4">
                  <img src={c.photo} alt={`${c.name} in a clear Espresso St can`} loading="lazy" className="mx-auto h-full w-auto rounded-[3px] object-contain" />
                </div>
              </Polaroid>
              <div className="mt-4 flex items-baseline justify-between gap-4 px-1">
                <p className="text-[15px] leading-snug text-espresso-soft">{c.description}</p>
                <span className="text-[17px] font-semibold tabular-nums">{gbp(c.price)}</span>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- Find us ---------------- */
function MapPanel() {
  const [show, setShow] = useState(false)
  return (
    <div className="relative aspect-[4/3] self-start overflow-hidden rounded-md border border-steel-line bg-steel">
      {show ? (
        <iframe
          title="Map of Victoria Park Road, Leicester"
          src="https://www.google.com/maps?q=Victoria+Park+Road,+Leicester&z=15&output=embed"
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <>
          {/* a stylised street grid, so it reads as "map" before anything loads from Google */}
          <svg className="absolute inset-0 h-full w-full text-white" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="400" height="300" fill="#E4E7EA" />
            <path d="M250 0 C 230 90, 270 170, 240 300" stroke="#C9D3B4" strokeWidth="70" fill="none" opacity=".7" />
            <g stroke="currentColor" strokeLinecap="round" fill="none">
              <path d="M-10 175 L 410 120" strokeWidth="14" />
              <path d="M70 -10 L 150 310" strokeWidth="9" />
              <path d="M330 -10 L 300 310" strokeWidth="9" />
              <path d="M-10 60 L 410 40" strokeWidth="6" />
              <path d="M-10 260 L 410 240" strokeWidth="6" />
              <path d="M200 -10 L 190 310" strokeWidth="5" />
            </g>
          </svg>
          <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-full" aria-hidden="true">
            <div className="grid h-11 w-11 place-items-center rounded-full rounded-br-none bg-red shadow-lg [transform:rotate(45deg)]">
              <span className="h-3.5 w-3.5 rounded-full bg-white" />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-3 bg-gradient-to-t from-white via-white/90 to-transparent p-5 pt-12">
            <p className="w-full text-[15px] font-semibold">Victoria Park Road, Leicester</p>
            <button onClick={() => setShow(true)} className="btn btn-line h-10 bg-white px-4 text-[15px]">
              Show map
            </button>
            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="btn btn-dark h-10 px-4 text-[15px]">
              Open in Google Maps
            </a>
          </div>
        </>
      )}
    </div>
  )
}

function FindUs() {
  const s = useSettings()
  const events = useEvents()
  const { day } = ukNow()
  const days: [string, string, string][] = [
    ['Sat', 'Saturday', s.sat_hours],
    ['Sun', 'Sunday', s.sun_hours],
    ['', 'Monday to Friday', 'Events and private hire'],
  ]
  const date = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

  return (
    <section id="find" className="py-20 sm:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <RevealHeading className="h2">Find the van</RevealHeading>
          <Reveal delay={0.1}>
          <p className="lead mt-4">
            Every weekend on {s.permanent_location}, near the London Road roundabout and the University of Leicester.
          </p>
          </Reveal>
          <Reveal delay={0.2}>
          <Status className="mt-6 text-[16px]" />
          <table className="mt-6 w-full text-[17px]">
            <tbody>
              {days.map(([k, label, h]) => (
                <tr key={label} className={cn('border-b border-steel-line', day === k && 'font-semibold')}>
                  <th scope="row" className="py-3.5 text-left font-normal">
                    {label}
                    {day === k && <span className="ml-2 text-red">today</span>}
                  </th>
                  <td className="py-3.5 text-right tabular-nums">{hrs(h)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <a href={MAPS_URL} target="_blank" rel="noreferrer" className="btn btn-dark mt-8">
            Get directions
          </a>
          </Reveal>
        </div>
        <MapPanel />
      </div>

      {events && events.length > 0 && (
      <div className="wrap mt-20">
        <Reveal>
        <h3 className="text-[26.5px] font-semibold">Pop-ups and shows</h3>
        <p className="mt-1 text-espresso-soft">Car meets, festivals and rallies we’re booked for, on top of our weekend pitch.</p>
        </Reveal>
        <Reveal delay={0.12}>
        {(
          <ol className="mt-6 border-t border-steel-line">
            {events.map((e) => (
              <li key={e.id} className="grid grid-cols-[7rem_1fr_auto] items-baseline gap-4 border-b border-steel-line py-4">
                <span className="font-semibold tabular-nums">{date(e.event_date)}</span>
                <span>
                  <span className="font-semibold">{e.title}</span>
                  <span className="block text-[15px] text-espresso-soft">
                    {e.location}
                    {e.start_time ? `, ${e.start_time}${e.end_time ? `–${e.end_time}` : ''}` : ''}
                  </span>
                </span>
                {e.maps_url && (
                  <a href={e.maps_url} target="_blank" rel="noreferrer" className="link text-[15px]">
                    Directions
                  </a>
                )}
              </li>
            ))}
          </ol>
        )}
        </Reveal>
      </div>
      )}
    </section>
  )
}

/* ---------------- Story ---------------- */
function Story() {
  return (
    <section id="story" className="bg-steel py-20 sm:py-28">
      <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <Polaroid tilt={-2} caption="The HY, rebuilt by hand" className="mx-auto w-full max-w-[480px]">
          <img src="/media/van-sky.webp" alt="The Espresso St van parked outside on a sunny day, hatch open" loading="lazy" className="aspect-[4/5] w-full object-cover" />
        </Polaroid>
        <div>
          <RevealHeading className="h2">From fire truck to coffee van</RevealHeading>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-prose text-[19px] leading-[1.6] text-espresso-soft">
              Our van spent its working life as a fire truck in France. In 1957 it was answering emergency calls. Now, after two
              months of rebuilding it by hand, it answers coffee orders.
            </p>
          </Reveal>
          <Reveal delay={0.3}>
            <Link to="/story" className="link mt-8 inline-block text-[17px]">
              Read the story of our van
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Catering ---------------- */
function Catering() {
  const facts = [
    ['Silent battery power', 'No generator noise or fumes, so we can set up right next to your guests.'],
    ['Anywhere in the UK', 'Based in Leicester, regularly across the Midlands, and further on request.'],
    ['Priced for your event', 'Quotes are based on location, hours and guest count.'],
  ]
  return (
    <section className="bg-red text-white">
      <div className="grid lg:grid-cols-2">
        <div className="grid place-items-center px-5 pt-16 sm:px-12 lg:py-24">
          <Polaroid tilt={-2.5} caption="Iced cans, ready for your guests" className="w-full max-w-[460px]">
            <img src="/media/cans-bench.webp" alt="Three Espresso St cans on a bench beside the van" loading="lazy" className="aspect-[4/5] w-full object-cover" />
          </Polaroid>
        </div>
        <div className="px-5 py-16 sm:px-12 lg:px-16 lg:py-24">
          <RevealHeading className="h2">Bring the van to your event</RevealHeading>
          <Reveal delay={0.1}><p className="mt-4 max-w-prose text-[19px] text-white">Weddings, car shows, brand launches, corporate days and private parties.</p></Reveal>
          <dl className="mt-10 space-y-6">
            {facts.map(([t, d], i) => (
              <Reveal key={t} delay={0.15 + i * 0.1}>
                <dt className="text-[19px] font-semibold">{t}</dt>
                <dd className="mt-1 max-w-[46ch] text-white">{d}</dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={0.2}>
            <Link to="/catering" className="btn btn-white mt-10">
              Book the van
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Instagram ---------------- */
type Post = { id: string; type: 'image' | 'video'; image?: string; video?: string; caption: string; url: string }

// Shown until the Instagram feed is connected (INSTAGRAM_TOKEN in Vercel)
const FALLBACK: Post[] = [
  ['/media/cans-stack.webp', 'Three cans stacked: Spanish latte, white chocolate matcha and iced mocha'],
  ['/media/can-night-1.webp', 'A matcha can held up against the van at night'],
  ['/media/cans-counter.webp', 'Iced lattes lined up on the van counter'],
  ['/media/can-night-2.webp', 'An iced latte can at night'],
  ['/media/van-event.webp', 'The van serving at an outdoor event'],
  ['/media/can-night-3.webp', 'A mocha can at night'],
].map(([image, caption], i) => ({ id: `f${i}`, type: 'image', image, caption, url: INSTAGRAM_URL }))

function useInstagram() {
  const [posts, set] = useState<Post[]>(FALLBACK)
  useEffect(() => {
    let live = true
    fetch('/api/instagram')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (live && d?.posts?.length) set(d.posts.slice(0, 6))
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  return posts
}

function Tile({ p }: { p: Post }) {
  const [playing, setPlaying] = useState(false)
  return (
    <a
      href={p.url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${p.type === 'video' ? 'Watch' : 'View'} on Instagram: ${p.caption || 'Espresso St post'}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-[4px] bg-steel"
      onMouseEnter={() => setPlaying(true)}
      onMouseLeave={() => setPlaying(false)}
    >
      {p.type === 'video' && p.video && playing ? (
        <video src={p.video} poster={p.image} autoPlay muted loop playsInline className="h-full w-full object-cover" />
      ) : (
        <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      )}
      {p.type === 'video' && (
        <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-black/55 text-white">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M3 1.5v11l9-5.5z" fill="currentColor" />
          </svg>
        </span>
      )}
    </a>
  )
}

function Instagram() {
  const posts = useInstagram()
  return (
    <section className="py-20 sm:py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <RevealHeading className="h2">{INSTAGRAM_HANDLE}</RevealHeading>
            <Reveal delay={0.1}><p className="lead mt-4">Our latest posts and videos. Tap one to watch it on Instagram.</p></Reveal>
          </div>
          <Reveal delay={0.2}>
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-dark">
              Follow on Instagram
            </a>
          </Reveal>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
          {posts.map((p, i) => (
            <li key={p.id}>
              <Reveal delay={(i % 3) * 0.08}>
                <Tile p={p} />
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Home() {
  usePageMeta('Espresso St · Specialty coffee van in Leicester', 'Craft coffee and sealed iced cans from our rebuilt 1957 Citroën HY. Every weekend on Victoria Park Road, Leicester, plus event catering across the UK.', '/')
  return (
    <>
      <Hero />
      <Drinks />
      <FindUs />
      <Story />
      <Catering />
      <Instagram />
    </>
  )
}
