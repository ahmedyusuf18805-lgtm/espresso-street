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
  const s = useSettings()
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
            <Link to="/catering#book" className="btn btn-red h-14 w-full px-8 text-[17px] shadow-[0_10px_24px_-10px_rgba(217,26,42,.7)] sm:w-auto">
              Book us for your event
            </Link>
            <a href="#find" className="btn btn-line h-14 w-full px-7 text-[17px] sm:w-auto">
              Find the van
            </a>
          </div>
          <dl className="anim-rise mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-steel-line pt-5 text-[15px]" style={{ animationDelay: '.9s' }}>
            <div>
              <dt className="text-espresso-soft">Saturday</dt>
              <dd className="font-semibold">{hrs(s.sat_hours)}</dd>
            </div>
            <div>
              <dt className="text-espresso-soft">Sunday</dt>
              <dd className="font-semibold">{hrs(s.sun_hours)}</dd>
            </div>
            <div>
              <dt className="text-espresso-soft">Where</dt>
              <dd className="font-semibold">Victoria Park Rd</dd>
            </div>
          </dl>
        </div>

        {/* the van "pulls up": the sketch drives in from the right, once */}
        <div className="relative order-1 -mr-5 sm:-mr-8 lg:order-2 lg:-mr-[max(2rem,calc((100vw-1200px)/2+2rem))]">
          <img
            src="/media/van-sketch.png"
            alt="Line drawing of the red Espresso St Citroën HY van with its serving hatch open"
            className="anim-drive ml-auto block h-auto w-full max-w-[820px]"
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
  const cans = CANS.filter((c) => c.name !== 'Mango Matcha')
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
                <div className="grid aspect-[4/5] place-items-center text-espresso-soft">
                  <div className="flex flex-col items-center gap-3">
                    <svg width="34" height="64" viewBox="0 0 34 64" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <rect x="3" y="4" width="28" height="56" rx="5" />
                      <path d="M3 10h28M3 54h28" />
                    </svg>
                    <span className="text-[14px]">Photo coming soon</span>
                  </div>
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
    <Polaroid tilt={1.2} caption="Victoria Park Road, every weekend" className="self-start">
    <div className="relative aspect-[4/3] overflow-hidden">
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
          <img src="/media/van-event.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-espresso/45" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap gap-3 p-5">
            <button onClick={() => setShow(true)} className="btn btn-white">
              Show map
            </button>
            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="btn border border-white/60 text-white hover:bg-white/10">
              Open in Google Maps
            </a>
          </div>
        </>
      )}
    </div>
    </Polaroid>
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
          <a href={MAPS_URL} target="_blank" rel="noreferrer" className="btn btn-red mt-8">
            Get directions
          </a>
          </Reveal>
        </div>
        <MapPanel />
      </div>

      <div className="wrap mt-20">
        <Reveal>
        <h3 className="text-[26.5px] font-semibold">Pop-ups and shows</h3>
        <p className="mt-1 text-espresso-soft">Car meets, festivals and rallies we’re booked for, on top of our weekend pitch.</p>
        </Reveal>
        <Reveal delay={0.12}>
        {events === null ? (
          <div className="mt-6 h-16 animate-pulse rounded-md bg-steel" />
        ) : events.length === 0 ? (
          <p className="mt-6 rounded-md bg-steel px-5 py-5 text-espresso-soft">
            No pop-ups announced yet. New dates go up on{' '}
            <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="link text-espresso">
              Instagram {INSTAGRAM_HANDLE}
            </a>{' '}
            first.
          </p>
        ) : (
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
          <RevealHeading className="h2">Two apprentices and a French classic</RevealHeading>
          <div className="mt-6 space-y-4 text-[19px] leading-[1.6] text-espresso-soft">
            <Reveal delay={0.1}><p>
              Espresso St is Ahmed and Hussain: two 20-year-old apprentices who love coffee and know their way around an engine.
            </p></Reveal>
            <Reveal delay={0.2}><p>
              We bought a classic Citroën HY and rebuilt it by hand, then fitted a La Marzocco Linea Mini, a Mahlkönig grinder and an
              off-grid battery system. It runs silent, with no generator, wherever we park it.
            </p></Reveal>
          </div>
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
          <Reveal delay={0.1}><p className="mt-4 max-w-prose text-[19px] text-white/85">Weddings, car shows, brand launches, corporate days and private parties.</p></Reveal>
          <dl className="mt-10 space-y-6">
            {facts.map(([t, d], i) => (
              <Reveal key={t} delay={0.15 + i * 0.1}>
                <dt className="text-[19px] font-semibold">{t}</dt>
                <dd className="mt-1 max-w-[46ch] text-white/80">{d}</dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={0.2}>
            <Link to="/catering" className="btn btn-white mt-10">
              Get a quote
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
      className="group relative block aspect-[4/5] overflow-hidden bg-steel"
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
        <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
          {posts.map((p, i) => (
            <li key={p.id}>
              <Polaroid small tilt={[-1.2, 0.8, -0.5, 1.1, -0.9, 0.6][i % 6]} className="pb-7 sm:pb-9">
                <Tile p={p} />
              </Polaroid>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default function Home() {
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
