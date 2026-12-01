import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/meta'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, MAPS_URL, useEvents, useSettings } from '../lib/data'
import { ukNow } from '../lib/status'
import { cn } from '../lib/utils'
import { Status } from '../components/Layout'
import { Intro, Reveal, RevealHeading } from '../components/Motion'
import MapPanel from '../components/MapPanel'

const hrs = (h: string) => h.replace(' - ', '–')
const date = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

export default function Find() {
  usePageMeta(
    'Find the van · Espresso St, Victoria Park Road, Leicester',
    'Opening hours, map and directions for the Espresso St coffee van on Victoria Park Road, Leicester, plus upcoming pop-ups and shows.',
    '/find',
  )
  const s = useSettings()
  const events = useEvents(12)
  const { day } = ukNow()
  const days: [string, string, string][] = [
    ['Sat', 'Saturday', hrs(s.sat_hours)],
    ['Sun', 'Sunday', hrs(s.sun_hours)],
    ['', 'Monday to Friday', 'Events and private hire'],
  ]

  return (
    <>
      <section className="wrap grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <Intro>
          <p className="mb-3 -rotate-2 font-hand text-[24px] text-red">Where to find us</p>
          <h1 className="display text-[65px] sm:text-[81px] lg:text-[101px]">Find the van</h1>
          <p className="lead mt-4">
            Every weekend on {s.permanent_location}, near the London Road roundabout and the University of Leicester.
          </p>
          <Status className="mt-6 text-[17px]" />
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="btn btn-dark h-14 px-8 text-[17px]">
              Get directions
            </a>
          </div>
        </Intro>
        <Intro delay={0.2}>
          <MapPanel />
        </Intro>
      </section>

      <section className="bg-steel py-20 sm:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <RevealHeading className="h2">Opening hours</RevealHeading>
            <table className="mt-8 w-full text-[19px]">
              <tbody>
                {days.map(([k, label, h]) => (
                  <Reveal as="tr" key={label} className={cn('border-b border-steel-line', day === k && 'font-semibold')}>
                    <th scope="row" className="py-4 text-left font-normal">
                      {label}
                      {day === k && <span className="ml-2 text-red">today</span>}
                    </th>
                    <td className="py-4 text-right tabular-nums">{h}</td>
                  </Reveal>
                ))}
              </tbody>
            </table>
            <Reveal>
              <p className="mt-6 max-w-prose text-espresso-soft">
                If the weather or an event changes our plans, we post it on{' '}
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="link text-espresso">
                  Instagram {INSTAGRAM_HANDLE}
                </a>{' '}
                first.
              </p>
            </Reveal>
          </div>

          <div>
            <RevealHeading className="h2">Pop-ups and shows</RevealHeading>
            <Reveal>
              <p className="mt-4 text-espresso-soft">Car meets, festivals and rallies we’re booked for, on top of our weekend pitch.</p>
            </Reveal>
            {events === null ? (
              <div className="mt-8 space-y-3" aria-hidden="true">
                {[0, 1].map((i) => (
                  <div key={i} className="h-16 animate-pulse rounded-md bg-white/70" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <Reveal className="mt-8 rounded-md bg-white p-6">
                <p className="text-[19px] font-semibold">No pop-ups announced right now</p>
                <p className="mt-1 text-espresso-soft">New dates go up on Instagram first.</p>
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-dark mt-5">
                  Follow on Instagram
                </a>
              </Reveal>
            ) : (
              <ol className="mt-8 border-t border-steel-line">
                {events.map((e) => (
                  <Reveal as="li" key={e.id} className="grid grid-cols-[6.5rem_1fr_auto] items-baseline gap-4 border-b border-steel-line py-4">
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
                  </Reveal>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      <section className="bg-red text-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-12">
          <RevealHeading className="h2 !text-[40px] sm:!text-[52px]">Want the van at your event?</RevealHeading>
          <Link to="/catering#book" className="btn btn-white h-14 px-8 text-[17px]">
            Book the van
          </Link>
        </div>
      </section>
    </>
  )
}
