import { usePageMeta } from '../lib/meta'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES, useMenu, type MenuItem } from '../lib/data'
import { cn } from '../lib/utils'
import { Crossfade, Intro, Reveal } from '../components/Motion'
import Polaroid from '../components/Polaroid'

type Temp = 'all' | 'hot' | 'iced'
const FILTERS: { id: Temp; label: string }[] = [
  { id: 'all', label: 'Everything' },
  { id: 'hot', label: 'Hot' },
  { id: 'iced', label: 'Iced' },
]

const price = (n: number, extra = false) => `${extra ? '+' : ''}£${n.toFixed(2)}`

function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={cn('inline-block h-3 w-3 fill-red', className)} aria-hidden="true">
      <path d="M6 .6l1.6 3.4 3.7.4-2.8 2.5.8 3.7L6 8.7 2.7 10.6l.8-3.7L.7 4.4l3.7-.4z" />
    </svg>
  )
}

function Item({ m }: { m: MenuItem }) {
  const both = m.category === 'classics' && m.temps.includes('hot') && m.temps.includes('iced')
  return (
    <Reveal as="li" className={cn('py-4', !m.is_available && 'opacity-45')}>
      <div className="flex items-baseline gap-3">
        <h3 className="text-[19px] font-semibold leading-snug">
          {m.name}
          {m.is_signature && (
            <>
              {' '}
              <Star className="-translate-y-px" />
              <span className="sr-only">(one of our favourites)</span>
            </>
          )}
        </h3>
        <span className="mb-1.5 flex-1 border-b border-dotted border-espresso/30" aria-hidden="true" />
        <span className="font-hand text-[21px] leading-none text-red">{price(m.price)}</span>
      </div>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[15px] text-espresso-soft">
        {m.description && <span>{m.description}</span>}
        {both && <span className="whitespace-nowrap font-hand text-[15px] text-espresso/60">hot or iced</span>}
        {!m.is_available && <span className="font-semibold text-espresso">Not available today</span>}
      </div>
      {m.note && <p className="mt-1.5 -rotate-1 font-hand text-[17px] text-espresso">{m.note}</p>}
    </Reveal>
  )
}

export default function Menu() {
  usePageMeta('Menu · Espresso St, Leicester', 'Espresso classics, signature lattes, ceremonial matcha and tea, hot or sealed over ice in a clear can. Prices from our coffee van on Victoria Park Road.', '/menu')
  const menu = useMenu()
  const [temp, setTemp] = useState<Temp>('all')

  const groups = useMemo(
    () =>
      CATEGORIES.filter((c) => c.id !== 'extras')
        .map((c) => ({ ...c, items: menu.filter((m) => m.category === c.id && (temp === 'all' || m.temps.includes(temp))) }))
        .filter((g) => g.items.length),
    [menu, temp],
  )
  const extras = menu.filter((m) => m.category === 'extras' && m.is_available)

  return (
    <>
      <section className="wrap grid items-end gap-10 pb-10 pt-12 sm:pt-16 lg:grid-cols-[1fr_auto] lg:pt-20">
        <Intro>
          <p className="mb-3 -rotate-2 font-hand text-[24px] text-red">Poured from the hatch</p>
          <h1 className="display text-[65px] sm:text-[81px] xl:text-[101px]">The menu</h1>
          <p className="lead mt-4">
            Everything we pour from the hatch. Espresso is pulled on our La Marzocco Linea Mini, and every signature and matcha comes hot or
            sealed over ice in a clear can.
          </p>
        </Intro>
        <Polaroid immediate tilt={2} caption="Today at the hatch" className="hidden w-[300px] lg:block">
          <Crossfade className="aspect-square w-full" images={[{ src: '/media/cans-counter.webp', alt: 'Iced lattes in clear cans on the van counter' }, { src: '/media/can-night-1.webp', alt: 'A matcha can held up against the van' }, { src: '/media/cans-stack.webp', alt: 'Three cans stacked' }]} />
        </Polaroid>
      </section>

      {/* filter bar */}
      <div className="sticky top-[68px] z-30 border-y border-steel-line bg-white/95 backdrop-blur">
        <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3 py-3">
          <div role="radiogroup" aria-label="Show drinks" className="inline-flex rounded-md bg-steel p-1">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                role="radio"
                aria-checked={temp === f.id}
                onClick={() => setTemp(f.id)}
                className={cn('h-9 rounded px-4 text-[15px] font-semibold transition-colors', temp === f.id ? 'bg-espresso text-white' : 'text-espresso-soft hover:text-espresso')}
              >
                {f.label}
              </button>
            ))}
          </div>
          <nav aria-label="Menu sections" className="hidden gap-6 text-[15px] font-medium md:flex">
            {groups.map((g) => (
              <a key={g.id} href={`#${g.id}`} className="hover:text-red">
                {g.label}
              </a>
            ))}
          </nav>
          <p className="ml-auto hidden items-center gap-2 text-[14px] text-espresso-soft sm:flex">
            <Star /> <span className="font-hand text-[17px] text-espresso">Our favourites</span>
          </p>
        </div>
      </div>

      <section className="wrap py-14 sm:py-20">
        <div className="grid gap-x-20 gap-y-16 lg:grid-cols-2">
          {groups.map((g) => (
            <div key={g.id} id={g.id} className="scroll-mt-36">
              <Reveal className="flex items-baseline justify-between gap-4 border-b-2 border-espresso pb-2">
                <h2 className="display text-[52px] sm:text-[65px]">{g.label}</h2>
                {g.note && <span className="-rotate-2 font-hand text-[18px] text-red">{g.note}</span>}
              </Reveal>
              <ul className="divide-y divide-steel-line">
                {g.items.map((m) => (
                  <Item key={m.id} m={m} />
                ))}
              </ul>
              {g.id === groups[groups.length - 1].id && (
                // the van sketch from the printed menu board, parked beside the last section
                <Reveal>
                <img
                  src="/media/van-sketch.png"
                  alt="Line drawing of the Espresso St Citroën HY van with its hatch open"
                  loading="lazy"
                  className="ml-auto mt-8 block w-full max-w-[420px]"
                  width={820}
                  height={765}
                />
                </Reveal>
              )}
            </div>
          ))}
        </div>

        {extras.length > 0 && (
          <Reveal className="mt-16 rounded-md bg-steel px-6 py-5 sm:px-8">
            <h2 className="text-[19px] font-semibold">Extras</h2>
            <ul className="mt-2 flex flex-wrap gap-x-10 gap-y-2 text-[17px]">
              {extras.map((m) => (
                <li key={m.id}>
                  {m.name}
                  {m.description && <span className="text-espresso-soft"> ({m.description.toLowerCase()})</span>}{' '}
                  <span className="font-hand text-[19px] text-red">{price(m.price, true)}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        <p className="mt-8 max-w-prose text-[15px] text-espresso-soft">
          Allergies or dietary needs? Ask at the hatch and we’ll talk you through what’s in each drink. The menu can change at pop-ups and
          events.
        </p>
      </section>

      <section className="bg-red text-white">
        <div className="wrap flex flex-wrap items-center justify-between gap-6 py-12">
          <h2 className="display text-[41.5px] sm:text-[52px]">Want this menu at your event?</h2>
          <Link to="/catering#book" className="btn btn-white h-14 px-8 text-[17px]">
            Book the van
          </Link>
        </div>
      </section>
    </>
  )
}
