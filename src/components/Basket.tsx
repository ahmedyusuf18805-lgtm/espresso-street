import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, X } from 'lucide-react'
import { useCart } from '../lib/cart'
import { gbp } from '../lib/utils'

export function BasketButton() {
  const { count, setOpen } = useCart()
  return (
    <button onClick={() => setOpen(true)} className="relative grid h-11 w-11 place-items-center rounded-md hover:bg-steel" aria-label={`Basket, ${count} item${count === 1 ? '' : 's'}`}>
      <ShoppingBag size={21} />
      {count > 0 && <span className="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-red px-1 text-[11px] font-bold text-white">{count}</span>}
    </button>
  )
}

export function QtyStepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex h-10 items-center rounded-md border border-espresso/20" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" onClick={() => onChange(value - 1)} className="grid h-full w-10 place-items-center hover:bg-steel" aria-label="One fewer">
        <Minus size={15} />
      </button>
      <span className="w-8 text-center text-[15px] font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= 20} className="grid h-full w-10 place-items-center hover:bg-steel disabled:opacity-40" aria-label="One more">
        <Plus size={15} />
      </button>
    </div>
  )
}

export function BasketDrawer() {
  const { open, setOpen, lines, setQty, subtotal } = useCart()
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [open, setOpen])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-espresso/40" onClick={() => setOpen(false)} />
      <aside role="dialog" aria-modal="true" aria-labelledby="basket-title" className="absolute inset-y-0 right-0 flex w-full max-w-[420px] flex-col bg-white shadow-2xl">
        <div className="flex h-[68px] items-center justify-between border-b border-steel-line px-6">
          <h2 id="basket-title" className="display text-[33px]">
            Your basket
          </h2>
          <button onClick={() => setOpen(false)} className="-mr-2 grid h-11 w-11 place-items-center" aria-label="Close basket" autoFocus>
            <X size={22} />
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="text-[19px] font-semibold">Your basket is empty</p>
            <p className="mt-1 text-espresso-soft">Beans, matcha and merch are all in the shop.</p>
            <Link to="/shop" onClick={() => setOpen(false)} className="btn btn-dark mt-6">
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-steel-line overflow-y-auto px-6">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-4 py-5">
                  <div className="h-20 w-16 shrink-0 overflow-hidden bg-steel">{l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}</div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold leading-snug">{l.name}</p>
                    {l.option && <p className="text-[14px] text-espresso-soft">{l.option}</p>}
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <QtyStepper value={l.qty} onChange={(n) => setQty(l.key, n)} label={l.name} />
                      <span className="font-semibold tabular-nums">{gbp(l.price * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-steel-line px-6 py-5">
              <div className="flex justify-between text-[17px]">
                <span>Subtotal</span>
                <span className="font-semibold tabular-nums">{gbp(subtotal)}</span>
              </div>
              <p className="mt-1 text-[14px] text-espresso-soft">Delivery or free collection from the van is chosen at checkout.</p>
              <Link to="/checkout" onClick={() => setOpen(false)} className="btn btn-red mt-5 h-14 w-full text-[17px]">
                Go to checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
