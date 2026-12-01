import { usePageMeta } from '../lib/meta'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { INSTAGRAM_URL, fromPrice, priceFor, useShop, type Product } from '../lib/data'
import { useCart } from '../lib/cart'
import { cn, gbp } from '../lib/utils'
import { Intro, Reveal } from '../components/Motion'
import { QtyStepper } from '../components/Basket'

const STATUS: Record<Product['status'], { label: string; cls: string }> = {
  in_stock: { label: 'In stock', cls: 'bg-matcha text-white' },
  pre_order: { label: 'Pre-order', cls: 'bg-espresso text-white' },
  coming_soon: { label: 'Coming soon', cls: 'bg-white text-espresso ring-1 ring-espresso/20' },
  sold_out: { label: 'Sold out', cls: 'bg-steel text-espresso-soft' },
}

const buyable = (p: Product, opt: string | null) => priceFor(p, opt) != null && (p.status === 'in_stock' || p.status === 'pre_order')

function Placeholder() {
  return (
    <div className="grid h-full w-full place-items-center text-espresso-soft">
      <span className="text-[14px]">Photo coming soon</span>
    </div>
  )
}

function ProductDialog({ p, onClose }: { p: Product; onClose: () => void }) {
  const { add, setOpen } = useCart()
  const [opt, setOpt] = useState(p.options[0] ?? null)
  const [qty, setQty] = useState(1)
  const s = STATUS[p.status]

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4 sm:p-8">
      <div className="fixed inset-0 bg-espresso/40" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="pd-title" className="relative grid w-full max-w-[920px] bg-white shadow-2xl md:grid-cols-2">
        <button onClick={onClose} className="absolute right-2 top-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-white/90" aria-label="Close" autoFocus>
          <X size={22} />
        </button>
        <div className="aspect-square bg-steel md:aspect-auto">{p.image_url ? <img src={p.image_url} alt={p.name} className="h-full w-full object-cover" /> : <Placeholder />}</div>
        <div className="flex flex-col p-6 sm:p-8">
          <span className={cn('self-start rounded px-2.5 py-1 text-[13px] font-semibold', s.cls)}>{s.label}</span>
          <h2 id="pd-title" className="mt-4 text-[33px] font-semibold leading-tight">
            {p.name}
          </h2>
          <p className="mt-2 font-hand text-[26px] text-red">{priceFor(p, opt) != null ? gbp(priceFor(p, opt)) : 'Price TBC'}</p>
          {p.description && <p className="mt-4 text-espresso-soft">{p.description}</p>}

          {p.options.length > 1 && (
            <fieldset className="mt-6">
              <legend className="text-[15px] font-semibold">Choose {/^\d/.test(p.options[0]) ? 'a size' : /^(XS|S|M|L|XL)$/.test(p.options[0]) ? 'a size' : 'an option'}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {p.options.map((o) => (
                  <label key={o} className={cn('cursor-pointer rounded-md border px-4 py-2 text-[15px] font-semibold transition-colors', opt === o ? 'border-espresso bg-espresso text-white' : 'border-espresso/20 hover:border-espresso')}>
                    <input type="radio" name="opt" value={o} checked={opt === o} onChange={() => setOpt(o)} className="sr-only" />
                    {o}
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="mt-auto pt-8">
            {buyable(p, opt) ? (
              <div className="flex flex-wrap items-center gap-3">
                <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} label={p.name} />
                <button
                  onClick={() => {
                    add({ id: p.id, name: p.name, option: p.options.length > 1 ? opt : null, price: priceFor(p, opt)!, image: p.image_url }, qty)
                    onClose()
                    setOpen(true)
                  }}
                  className="btn btn-red h-12 flex-1 px-6"
                >
                  {p.status === 'pre_order' ? 'Pre-order' : 'Add to basket'}
                </button>
              </div>
            ) : (
              <div>
                <p className="text-espresso-soft">
                  {p.status === 'sold_out' ? 'This has sold out. We post restocks on Instagram first.' : 'Not on sale yet. We’ll announce the drop on Instagram first.'}
                </p>
                <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer" className="btn btn-dark mt-4">
                  Follow for the drop
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Shop() {
  usePageMeta('Shop · Espresso St', 'House beans, ceremonial matcha and merch from Espresso St, Leicester.', '/shop')
  const products = useShop()
  const [active, setActive] = useState<Product | null>(null)

  return (
    <>
      <Intro className="wrap pb-10 pt-12 sm:pt-16 lg:pt-20">
        <p className="mb-3 -rotate-2 font-hand text-[24px] text-red">Take a bit of the van home</p>
        <h1 className="display text-[65px] sm:text-[81px] xl:text-[101px]">Shop</h1>
        <p className="lead mt-4">Our house beans, the ceremonial matcha from our cans, and merch with the HY on it.</p>
      </Intro>

      <section className="wrap pb-20 sm:pb-28">
        <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => {
            const s = STATUS[p.status]
            return (
              <li key={p.id}>
                <button onClick={() => setActive(p)} className="group block w-full text-left" aria-label={`${p.name}, ${fromPrice(p) != null ? gbp(fromPrice(p)) : 'price to be confirmed'}, ${s.label}`}>
                  <Reveal delay={(i % 3) * 0.08}>
                    <div className="relative aspect-square overflow-hidden rounded-md bg-steel">
                      {p.image_url ? <img src={p.image_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" /> : <Placeholder />}
                      <span className={cn('absolute left-3 top-3 rounded px-2.5 py-1 text-[13px] font-semibold', s.cls)}>{s.label}</span>
                    </div>
                  </Reveal>
                  <h2 className="mt-4 text-[19px] font-semibold">{p.name}</h2>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <span className="text-[15px] text-espresso-soft">{p.options.join(', ')}</span>
                    <span className="font-hand text-[21px] text-red">{fromPrice(p) != null ? `${Object.keys(p.option_prices ?? {}).length > 1 ? 'from ' : ''}${gbp(fromPrice(p))}` : 'Price TBC'}</span>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>

        <div className="mt-20 grid gap-8 border-t border-steel-line pt-10 sm:grid-cols-3">
          {[
            ['Collect from the van', 'Pick your order up free at Victoria Park Road on a weekend.'],
            ['UK delivery', 'Shipping costs are shown at checkout before you pay.'],
            ['Questions about an order?', 'Email us or send a DM on Instagram and we’ll sort it.'],
          ].map(([t, d]) => (
            <div key={t}>
              <h2 className="text-[19px] font-semibold">{t}</h2>
              <p className="mt-1 text-espresso-soft">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {active && <ProductDialog p={active} onClose={() => setActive(null)} />}
    </>
  )
}
