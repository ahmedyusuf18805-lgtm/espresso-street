import { Link } from 'react-router-dom'
import { Crossfade, Intro, Reveal, RevealHeading } from '../components/Motion'
import Polaroid from '../components/Polaroid'

// Sources: Citroën H Van history (Wikipedia; Goodwood Road & Racing; CarAdvice design review; Citroënvie).
const TIMELINE: { year: string; title: string; body: string }[] = [
  {
    year: '1939',
    title: 'The van before the van',
    body: 'Citroën launches the TUB, a front-wheel-drive van with a low, flat floor. War breaks out weeks later and fewer than 2,000 are ever built.',
  },
  {
    year: '1947',
    title: 'The H is born',
    body: 'After the war Citroën starts again with a clean sheet. Designed by Flaminio Bertoni, the H Van arrives as a simple, tough, front-wheel-drive box. Most are sold as the HY.',
  },
  {
    year: '1950s–70s',
    title: 'Working every street in France',
    body: 'Bakers, butchers, market traders, the post office, the police and ambulance crews all use the HY. Its low floor and tall box make it easy to work out of, and to sell from.',
  },
  {
    year: '1981',
    title: 'The last one rolls out',
    body: 'On 14 December 1981 the final HY leaves the Aulnay-sous-Bois factory near Paris, after 34 years and around 473,000 vans, with the design barely changed.',
  },
  {
    year: 'Today',
    title: 'Our 1957 fire truck, now a coffee van',
    body: 'Ours started life in 1957 as a fire truck in France. We brought it to Leicester, and over two months Ahmed and Hussain stripped it back and rebuilt it by hand into a coffee van. Now, instead of racing to fires, it parks up on Victoria Park Road every weekend and pours espresso through the hatch.',
  },
]

export default function Story() {
  return (
    <>
      {/* hero */}
      <section className="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:py-20">
        <Intro>
          <p className="mb-3 -rotate-2 font-hand text-[24px] text-red">Our story</p>
          <h1 className="display text-[65px] sm:text-[81px] xl:text-[101px]">A French workhorse, rebuilt in Leicester</h1>
          <p className="lead mt-6">
            Our van is a Citroën HY, one of the most recognisable vans ever made. Here’s where it came from, and how it ended up pouring
            coffee on Victoria Park Road.
          </p>
        </Intro>
        <Polaroid immediate tilt={2} caption="Our 1957 HY, hatch up" className="mx-auto w-full max-w-[540px]">
          <Crossfade className="aspect-[4/3] w-full" images={[{ src: '/media/van-side.webp', alt: 'The red Espresso St Citroën HY with its serving hatch open' }, { src: '/media/van-sky.webp', alt: 'The van parked outside on a sunny day' }, { src: '/media/van-event.webp', alt: 'The van serving at an event' }]} />
        </Polaroid>
      </section>

      {/* timeline: a real sequence, so the years carry the structure */}
      <section className="bg-steel py-20 sm:py-28">
        <div className="wrap">
          <RevealHeading className="h2">The HY, from 1947</RevealHeading>
          <div className="mt-12 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <ol className="relative max-w-[760px] border-l-2 border-espresso/15 pl-8 sm:pl-12">
            {TIMELINE.map((t) => (
              <Reveal as="li" key={t.year} className="relative pb-12 last:pb-0">
                <span className="absolute -left-[41px] top-2 h-4 w-4 rounded-full border-[3px] border-steel bg-red sm:-left-[57px]" aria-hidden="true" />
                <p className="font-hand text-[26px] leading-none text-red">{t.year}</p>
                <h3 className="mt-2 text-[26.5px] font-semibold leading-tight">{t.title}</h3>
                <p className="mt-2 max-w-prose text-[17px] leading-relaxed text-espresso-soft">{t.body}</p>
              </Reveal>
            ))}
          </ol>
          <div className="hidden lg:block">
            <img src="/media/van-sketch.png" alt="" className="sticky top-32 w-full" width={820} height={765} />
          </div>
          </div>
        </div>
      </section>

      {/* the corrugation */}
      <section className="py-20 sm:py-28">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Polaroid tilt={-2} caption="Those famous ribs" className="mx-auto w-full max-w-[480px] lg:order-2">
            <img src="/media/van-sky.webp" alt="Side view of the HY showing its ribbed, corrugated steel panels" loading="lazy" className="aspect-[4/5] w-full object-cover" />
          </Polaroid>
          <div className="lg:order-1">
            <RevealHeading className="h2">Why it looks like that</RevealHeading>
            <div className="mt-6 space-y-4 text-[19px] leading-[1.6] text-espresso-soft">
              <p>
                Those ribbed sides weren’t a style choice. Corrugating thin steel makes it much stiffer, so Citroën could build a strong van
                with less metal, less weight and less cost. The idea came from aircraft: German Junkers planes used ribbed metal skins
                decades earlier.
              </p>
              <p>
                Front-wheel drive meant no driveshaft under the floor, so the floor sits low and flat. You can stand up inside, and the
                counter ends up at just the right height to serve from. That’s exactly why it makes such a good coffee van.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* our HY */}
      <section className="bg-red text-white">
        <div className="wrap grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:gap-16">
          <Polaroid tilt={2.5} caption="Fresh off the counter" className="mx-auto w-full max-w-[440px]">
            <img src="/media/cans-counter.webp" alt="Iced lattes in clear cans on the van’s counter" loading="lazy" className="aspect-square w-full object-cover" />
          </Polaroid>
          <div>
            <RevealHeading className="h2">Two apprentices and one HY</RevealHeading>
            <div className="mt-6 space-y-4 text-[19px] leading-[1.6] text-white/85">
              <p>Espresso St is Ahmed and Hussain: two 20-year-old apprentices who love coffee and know their way around an engine.</p>
              <p>
                Our HY was built in 1957 and spent its working life as a fire truck in France. We brought it over and spent two months
                rebuilding it by hand, then fitted it out properly: a La Marzocco Linea Mini for the espresso, a Mahlkönig grinder, and an
                off-grid battery system so it runs silent, with no generator, wherever we park it.
              </p>
              <p>It used to answer emergency calls. Now it answers coffee orders.</p>
            </div>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/catering#book" className="btn btn-white h-14 px-8 text-[17px]">
                Book us for your event
              </Link>
              <Link to="/#find" className="btn h-14 border border-white/60 px-7 text-[17px] text-white hover:bg-white/10">
                Find the van
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
