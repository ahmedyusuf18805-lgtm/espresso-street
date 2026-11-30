import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type CartLine = { key: string; id: string; name: string; option: string | null; price: number; qty: number; image: string | null }

type Cart = {
  lines: CartLine[]
  count: number
  subtotal: number
  open: boolean
  setOpen: (v: boolean) => void
  add: (l: Omit<CartLine, 'key' | 'qty'>, qty?: number) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
}

const Ctx = createContext<Cart | null>(null)
const STORE = 'es-basket'

function load(): CartLine[] {
  try {
    const v = JSON.parse(localStorage.getItem(STORE) || '[]')
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(load)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(lines))
    } catch {
      /* storage unavailable: basket still works for this visit */
    }
  }, [lines])

  const value = useMemo<Cart>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0)
    const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0)
    return {
      lines,
      count,
      subtotal,
      open,
      setOpen,
      add: (l, qty = 1) =>
        setLines((cur) => {
          const key = `${l.id}::${l.option ?? ''}`
          const hit = cur.find((x) => x.key === key)
          return hit ? cur.map((x) => (x.key === key ? { ...x, qty: Math.min(20, x.qty + qty) } : x)) : [...cur, { ...l, key, qty }]
        }),
      setQty: (key, qty) => setLines((cur) => (qty <= 0 ? cur.filter((x) => x.key !== key) : cur.map((x) => (x.key === key ? { ...x, qty: Math.min(20, qty) } : x)))),
      remove: (key) => setLines((cur) => cur.filter((x) => x.key !== key)),
      clear: () => setLines([]),
    }
  }, [lines, open])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart must be used inside CartProvider')
  return c
}
