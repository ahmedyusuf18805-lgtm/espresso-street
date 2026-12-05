import { usePageMeta } from '../lib/meta'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Check, Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { CONTACT_EMAIL, FAQ, INSTAGRAM_HANDLE, INSTAGRAM_URL, PRICE_FROM, TESTIMONIALS } from '../lib/data'
import { cn } from '../lib/utils'
import { Crossfade, Intro, Reveal, RevealHeading } from '../components/Motion'
import Polaroid from '../components/Polaroid'

const EVENT_TYPES = ['Wedding', 'Car show or supercar meet', 'Corporate event', 'Brand activation', 'Festival', 'Private party', 'Other']

const OCCASIONS = [
  ['Weddings', 'Coffee and iced cans for your guests, from the drinks reception to the last dance.'],
  ['Car shows and supercar meets', 'A restored Citroën HY parked up with the classics, serving the crowd all day.'],
  ['Corporate days', 'Proper coffee for team days, open days and office takeovers.'],
  ['Brand activations', 'A van people stop to photograph, with your launch in their hand.'],
  ['Festivals', 'High-volume service from a compact, self-sufficient setup.'],
  ['Private parties', 'Birthdays, Eid, garden parties and everything in between.'],
]

const STEPS = [
  ['Tell us about your event', 'Send the date, location, rough guest numbers and how long you need us, using the form below.'],
  ['Get your quote', 'Within 48 hours we reply with an itemised quote based on location, hours and guest count.'],
  ['We pull up and pour', 'Confirm, and we arrive self-sufficient and ready to serve. No power or water hook-up needed.'],
]

type Form = {
  full_name: string
  email: string
  phone: string
  event_type: string
  event_date: string
  location: string
  guest_count: string
  service_hours: string
  notes: string
}
const EMPTY: Form = { full_name: '', email: '', phone: '', event_type: '', event_date: '', location: '', guest_count: '', service_hours: '', notes: '' }

function validate(f: Form) {
  const e: Partial<Record<keyof Form, string>> = {}
  if (!f.full_name.trim()) e.full_name = 'Enter your name.'
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter an email address like name@example.com.'
  if (f.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter a phone number we can call you on.'
  if (!f.event_type) e.event_type = 'Choose the type of event.'
  if (!f.event_date) e.event_date = 'Choose the event date.'
  if (!f.location.trim()) e.location = 'Enter the postcode or venue.'
  if (f.guest_count && (Number(f.guest_count) < 1 || Number(f.guest_count) > 100000)) e.guest_count = 'Enter a rough number of guests.'
  return e
}

function Field({ id, label, hint, error, children, className }: { id: string; label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
        {hint && <span className="ml-1 font-normal text-espresso-soft">{hint}</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-[14px] text-red">
          {error}
        </p>
      )}
    </div>
  )
}

const input =
  'h-12 w-full rounded-md border border-espresso/20 bg-white px-3.5 text-[16px] outline-none transition-colors placeholder:text-espresso/35 focus:border-espresso aria-[invalid=true]:border-red'

function BookingForm() {
  const [f, setF] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({})
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [sent, setSent] = useState<Form | null>(null)
  const today = new Date().toISOString().slice(0, 10)

  const bind = (k: keyof Form) => ({
    id: k,
    name: k,
    value: f[k],
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? `${k}-error` : undefined,
    onChange: (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value })),
  })

  async function submit(e: FormEvent) {
    e.preventDefault()
    const errs = validate(f)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus()
      return
    }
    if (!supabase) {
      setState('failed')
      return
    }
    setState('sending')
    const { error } = await supabase.from('catering_enquiries').insert({
      full_name: f.full_name.trim(),
      email: f.email.trim(),
      phone: f.phone.trim(),
      event_type: f.event_type,
      event_date: f.event_date,
      location: f.location.trim(),
      guest_count: f.guest_count ? Number(f.guest_count) : null,
      service_hours: f.service_hours.trim() || null,
      notes: f.notes.trim() || null,
    })
    if (error) {
      setState('failed')
      return
    }
    setSent(f)
    setF(EMPTY)
    setState('sent')
    requestAnimationFrame(() => document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' }))
  }

  if (state === 'sent' && sent) {
    const date = new Date(`${sent.event_date}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    return (
      <div role="status" className="rounded-md border border-steel-line bg-white p-6 sm:p-8">
        <h3 className="text-[26.5px] font-semibold leading-tight">Booking request sent</h3>
        <p className="mt-2 text-espresso-soft">
          Thanks, {sent.full_name.split(' ')[0]}. We’ll email you at <span className="font-semibold text-espresso">{sent.email}</span> with your quote within 48 hours.
        </p>
        <dl className="mt-6 grid grid-cols-[8rem_1fr] gap-x-4 gap-y-2 border-t border-steel-line pt-5 text-[15px]">
          <dt className="text-espresso-soft">Event</dt>
          <dd>{sent.event_type}</dd>
          <dt className="text-espresso-soft">Date</dt>
          <dd>{date}</dd>
          <dt className="text-espresso-soft">Location</dt>
          <dd>{sent.location}</dd>
          {sent.guest_count && (
            <>
              <dt className="text-espresso-soft">Guests</dt>
              <dd>{sent.guest_count}</dd>
            </>
          )}
        </dl>
        <button
          onClick={() => {
            setState('idle')
            setSent(null)
          }}
          className="btn btn-line mt-8"
        >
          Send another booking request
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-md border border-steel-line bg-white p-6 sm:p-8">
      {state === 'failed' && (
        <div role="alert" className="mb-6 rounded-md bg-red/10 px-4 py-3 text-[15px] text-red-deep">
          Your booking request didn’t send. Check your connection and try again, or email us at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">
            {CONTACT_EMAIL}
          </a>
          .
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="full_name" label="Full name" error={errors.full_name}>
          <input {...bind('full_name')} autoComplete="name" className={input} />
        </Field>
        <Field id="email" label="Email address" error={errors.email}>
          <input {...bind('email')} type="email" autoComplete="email" className={input} />
        </Field>
        <Field id="phone" label="Contact number" error={errors.phone}>
          <input {...bind('phone')} type="tel" autoComplete="tel" className={input} />
        </Field>
        <Field id="event_type" label="Event type" error={errors.event_type}>
          <select {...bind('event_type')} className={cn(input, 'appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns%3D%27http%3A//www.w3.org/2000/svg%27%20width%3D%2712%27%20height%3D%278%27%3E%3Cpath%20d%3D%27M1%201l5%205%205-5%27%20fill%3D%27none%27%20stroke%3D%27%2324170F%27%20stroke-width%3D%271.5%27/%3E%3C/svg%3E")] bg-[position:right_14px_center] bg-no-repeat pr-10')}>
            <option value="">Choose one</option>
            {EVENT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field id="event_date" label="Event date" error={errors.event_date}>
          <input {...bind('event_date')} type="date" min={today} className={input} />
        </Field>
        <Field id="location" label="Postcode or venue" error={errors.location}>
          <input {...bind('location')} autoComplete="postal-code" placeholder="e.g. LE1 7RH" className={input} />
        </Field>
        <Field id="guest_count" label="Estimated guests" hint="(optional)" error={errors.guest_count}>
          <input {...bind('guest_count')} type="number" inputMode="numeric" min={1} className={input} />
        </Field>
        <Field id="service_hours" label="Service hours" hint="(optional)" error={errors.service_hours}>
          <input {...bind('service_hours')} placeholder="e.g. 12:00–17:00" className={input} />
        </Field>
        <Field id="notes" label="Anything else we should know?" hint="(optional)" className="sm:col-span-2">
          <textarea
            {...bind('notes')}
            rows={5}
            placeholder="Timings, access, drinks you’d like, branding on cans…"
            className={cn(input, 'h-auto resize-y py-3 leading-relaxed')}
          />
        </Field>
      </div>
      <button type="submit" disabled={state === 'sending'} className="btn btn-red mt-8 h-14 w-full text-[17px] disabled:opacity-70 sm:w-auto sm:px-10">
        {state === 'sending' ? 'Sending…' : 'Send booking request'}
      </button>
      <p className="mt-4 text-[14px] text-espresso-soft">
        We only use your details to reply about this event.{' '}
        <Link to="/privacy" className="link">
          Privacy
        </Link>
      </p>
    </form>
  )
}

/** Phones only: a booking button that stays on screen once the top one has scrolled away, until the form is in view. */
function StickyBook() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const top = document.getElementById('hero-book')
    const form = document.getElementById('book')
    if (!top || !form) return
    let topVisible = true
    let formVisible = false
    const update = () => setShow(!topVisible && !formVisible)
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === top) topVisible = e.isIntersecting
        if (e.target === form) formVisible = e.isIntersecting
      }
      update()
    })
    io.observe(top)
    io.observe(form)
    return () => io.disconnect()
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          exit={{ y: 100 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-steel-line bg-white/95 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"
        >
          <a href="#book" className="btn btn-red h-12 w-full text-[17px]">
            Book the van
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Catering() {
  usePageMeta('Coffee van hire for events in Leicester and the Midlands · Espresso St', 'Hire our silent, battery-powered 1957 Citroën HY coffee van for weddings, car shows, corporate days, festivals and parties. Midlands as standard, anywhere in the UK.', '/catering')
  return (
    <>
      {/* hero */}
      <section className="wrap grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <Intro>
          <h1 className="display text-[65px] sm:text-[81px] xl:text-[101px]">Bring the van to your event</h1>
          <p className="lead mt-6">
            A fully self-sufficient coffee van with silent battery power. No generator noise or fumes, anywhere in the UK.
          </p>
          <a id="hero-book" href="#book" className="btn btn-red mt-8 h-14 w-full px-8 text-[17px] sm:w-auto">
            Book the van
          </a>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold">
            <li className="flex items-center gap-1.5"><Check size={17} aria-hidden="true" className="text-matcha" />5-star food hygiene rating</li>
            <li className="flex items-center gap-1.5"><Check size={17} aria-hidden="true" className="text-matcha" />Fully insured</li>
            <li className="flex items-center gap-1.5"><Check size={17} aria-hidden="true" className="text-matcha" />Quotes within 48 hours</li>
          </ul>
        </Intro>
        <Polaroid immediate tilt={1.8} caption="At the hatch" className="mx-auto w-full max-w-[560px]">
          <Crossfade className="aspect-[4/3] w-full" images={[{ src: '/media/van-event.webp', alt: 'The van serving at an event' }, { src: '/media/cans-bench.webp', alt: 'Three Espresso St cans on a bench by the van' }, { src: '/media/van-side.webp', alt: 'The red Espresso St Citroën HY with its serving hatch open' }]} />
        </Polaroid>
      </section>

      {/* facts */}
      <section className="border-y border-steel-line">
        <dl className="wrap grid gap-8 py-10 sm:grid-cols-3">
          {[
            ['Silent battery power', 'We set up right next to your guests without noise or fumes.'],
            ['Based in Leicester', 'Across the Midlands as standard, and anywhere in the UK on request.'],
            ['Priced for your event', 'Every quote is itemised and based on location, hours and guest count.'],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.12}>
              <dt className="text-[19px] font-semibold">{t}</dt>
              <dd className="mt-1 text-espresso-soft">{d}</dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* occasions */}
      <section className="py-20 sm:py-28">
        <div className="wrap">
          <RevealHeading className="h2">What we cater</RevealHeading>
          <ul className="mt-10 grid gap-x-16 border-t border-steel-line sm:grid-cols-2">
            {OCCASIONS.map(([t, d]) => (
              <Reveal as="li" key={t} className="border-b border-steel-line py-5">
                <h3 className="text-[21px] font-semibold">{t}</h3>
                <p className="mt-1 text-espresso-soft">{d}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {TESTIMONIALS.length > 0 && (
        <section className="pb-20 sm:pb-28">
          <div className="wrap">
            <RevealHeading className="h2">What people say</RevealHeading>
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {TESTIMONIALS.map((t, i) => (
                <Reveal as="li" key={t.name} delay={i * 0.1} className="rounded-md bg-steel p-6">
                  <blockquote className="text-[19px] leading-relaxed">“{t.quote}”</blockquote>
                  <p className="mt-4 text-[15px] font-semibold">{t.name}</p>
                  <p className="text-[15px] text-espresso-soft">{t.event}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* how it works: a real sequence, so numbered */}
      <section className="bg-steel py-20 sm:py-28">
        <div className="wrap">
          <RevealHeading className="h2">How booking works</RevealHeading>
          <ol className="mt-10 grid gap-10 sm:grid-cols-3">
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.12}>
                <span className="display block text-[52px] text-red">{i + 1}</span>
                <h3 className="mt-2 text-[21px] font-semibold">{t}</h3>
                <p className="mt-1 text-espresso-soft">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* questions organisers ask */}
      <section className="py-20 sm:py-28">
        <div className="wrap grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <RevealHeading className="h2">Good to know</RevealHeading>
          <div className="border-t border-steel-line">
            {FAQ.map((f) => (
              <Reveal key={f.q}>
              <details className="group border-b border-steel-line">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[19px] font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <Plus size={20} aria-hidden="true" className="shrink-0 transition-transform duration-200 group-open:rotate-45" />
                </summary>
                <p className="-mt-1 max-w-prose pb-5 text-espresso-soft">{f.a}</p>
              </details>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* form */}
      <section id="book" className="py-20 sm:py-28">
        <div className="wrap grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div>
            <RevealHeading className="h2">Book the van</RevealHeading>
            <Reveal>
              <p className="lead mt-4">Every event is different, so we price each one individually. Tell us what you have in mind and we’ll reply with an itemised quote within 48 hours.</p>
              {PRICE_FROM && <p className="mt-4 text-[19px] font-semibold">{PRICE_FROM}</p>}
            </Reveal>
            <Reveal className="mt-10 border-t border-steel-line pt-6">
              <h3 className="text-[19px] font-semibold">Prefer to talk?</h3>
              <p className="mt-2 text-espresso-soft">
                Email{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="link text-espresso">
                  {CONTACT_EMAIL}
                </a>{' '}
                or send us a DM on{' '}
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="link text-espresso">
                  Instagram {INSTAGRAM_HANDLE}
                </a>
                .
              </p>
            </Reveal>
          </div>
          <Reveal>
            <BookingForm />
          </Reveal>
        </div>
      </section>
      <StickyBook />
    </>
  )
}
