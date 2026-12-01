import { usePageMeta } from '../lib/meta'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useCart } from '../lib/cart'
import { cn, gbp } from '../lib/utils'
import { CONTACT_EMAIL } from '../lib/data'
import { Intro } from '../components/Motion'

/**
 * Checkout. Everything up to payment is built; the payment step is a placeholder
 * until Stripe is connected. To go live: create a Stripe Checkout Session from a
 * server function (/api/checkout) using each product's stripe_price_id, then
 * redirect to session.url in startPayment().
 */
const STRIPE_CONNECTED = false

const input =
  'h-12 w-full rounded-md border border-espresso/20 bg-white px-3.5 text-[16px] outline-none transition-colors focus:border-espresso aria-[invalid=true]:border-red'

type Method = 'collect' | 'delivery'

export default function Checkout() {
  usePageMeta('Checkout · Espresso St', 'Checkout for your Espresso St order.', '/checkout')
  const { lines, subtotal, setQty } = useCart()
  const [method, setMethod] = useState<Method>('collect')
  const [f, setF] = useState({ name: '', email: '', phone: '', line1: '', line2: '', town: '', postcode: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }))

  function startPayment(e: FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!f.name.trim()) errs.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) errs.email = 'Enter an email address like name@example.com.'
    if (method === 'delivery') {
      if (!f.line1.trim()) errs.line1 = 'Enter the first line of your address.'
      if (!f.town.trim()) errs.town = 'Enter your town or city.'
      if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(f.postcode.trim())) errs.postcode = 'Enter a UK postcode like LE1 7RH.'
    }
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(Object.keys(errs)[0])?.focus()
      return
    }
    // STRIPE_CONNECTED === false: the button is disabled, so this never runs yet.
  }

  if (lines.length === 0) {
    return (
      <section className="wrap grid min-h-[50vh] place-items-center py-20 text-center">
        <div>
          <h1 className="display text-[65px]">Checkout</h1>
          <p className="mt-3 text-espresso-soft">Your basket is empty.</p>
          <Link to="/shop" className="btn btn-dark mt-6">
            Browse the shop
          </Link>
        </div>
      </section>
    )
  }

  const err = (k: string) => errors[k] && <p id={`${k}-error`} className="text-[14px] text-red">{errors[k]}</p>
  const field = (k: keyof typeof f, label: string, props: Record<string, unknown> = {}, className = '') => (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={k} className="text-[15px] font-semibold">
        {label}
      </label>
      <input id={k} value={f[k]} onChange={set(k)} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${k}-error` : undefined} className={input} {...props} />
      {err(k)}
    </div>
  )

  return (
    <section className="wrap py-12 sm:py-16">
      <Intro><h1 className="display text-[65px] sm:text-[81px]">Checkout</h1></Intro>
      <form onSubmit={startPayment} noValidate className="mt-10 grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
        <div className="space-y-12">
          <fieldset>
            <legend className="text-[26.5px] font-semibold">Your details</legend>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {field('name', 'Full name', { autoComplete: 'name' }, 'sm:col-span-2')}
              {field('email', 'Email address', { type: 'email', autoComplete: 'email' })}
              {field('phone', 'Phone (optional)', { type: 'tel', autoComplete: 'tel' })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-[26.5px] font-semibold">How would you like it?</legend>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {(
                [
                  ['collect', 'Collect from the van', 'Free. Victoria Park Road, any weekend.'],
                  ['delivery', 'UK delivery', 'Shipping shown before you pay.'],
                ] as [Method, string, string][]
              ).map(([v, t, d]) => (
                <label key={v} className={cn('cursor-pointer rounded-md border p-4 transition-colors', method === v ? 'border-espresso ring-1 ring-espresso' : 'border-espresso/20 hover:border-espresso/50')}>
                  <input type="radio" name="method" value={v} checked={method === v} onChange={() => setMethod(v)} className="sr-only" />
                  <span className="block font-semibold">{t}</span>
                  <span className="text-[15px] text-espresso-soft">{d}</span>
                </label>
              ))}
            </div>
            {method === 'delivery' && (
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {field('line1', 'Address line 1', { autoComplete: 'address-line1' }, 'sm:col-span-2')}
                {field('line2', 'Address line 2 (optional)', { autoComplete: 'address-line2' }, 'sm:col-span-2')}
                {field('town', 'Town or city', { autoComplete: 'address-level2' })}
                {field('postcode', 'Postcode', { autoComplete: 'postal-code' })}
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend className="text-[26.5px] font-semibold">Payment</legend>
            <div className="mt-5 rounded-md border border-dashed border-espresso/25 bg-steel p-6">
              <p className="flex items-center gap-2 font-semibold">
                <Lock size={16} /> Card payments open soon
              </p>
              <p className="mt-1 text-[15px] text-espresso-soft">
                Secure card payments are being set up. Until then, email{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className="link text-espresso">
                  {CONTACT_EMAIL}
                </a>{' '}
                to order.
              </p>
            </div>
          </fieldset>
        </div>

        {/* summary */}
        <aside className="self-start rounded-md bg-steel p-6 lg:sticky lg:top-[92px]">
          <h2 className="text-[21px] font-semibold">Order summary</h2>
          <ul className="mt-4 divide-y divide-steel-line">
            {lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-4 py-3 text-[15px]">
                <span>
                  {l.name}
                  {l.option && <span className="text-espresso-soft">, {l.option}</span>}
                  <span className="text-espresso-soft"> × {l.qty}</span>
                  <button type="button" onClick={() => setQty(l.key, 0)} className="ml-2 text-[13px] text-espresso-soft underline underline-offset-2 hover:text-red">
                    Remove
                  </button>
                </span>
                <span className="tabular-nums">{gbp(l.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-steel-line pt-3 text-[15px]">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{gbp(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>{method === 'collect' ? 'Collection' : 'Delivery'}</dt>
              <dd>{method === 'collect' ? 'Free' : 'Shown before payment'}</dd>
            </div>
          </dl>
          <div className="mt-3 flex justify-between border-t border-espresso pt-3 text-[19px] font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{gbp(subtotal)}{method === 'delivery' ? ' + delivery' : ''}</span>
          </div>
          <button type="submit" disabled={!STRIPE_CONNECTED} className="btn btn-red mt-6 h-14 w-full text-[17px] disabled:cursor-not-allowed disabled:opacity-50">
            Pay {gbp(subtotal)}
          </button>
          {!STRIPE_CONNECTED && <p className="mt-2 text-center text-[13.6px] text-espresso-soft">Payments aren’t switched on yet.</p>}
        </aside>
      </form>
    </section>
  )
}
