import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/* ---------- business constants ---------- */
/** Shop is hidden from the menus until products have photos and prices. Flip to true to show it. */
export const SHOP_LIVE = false

export const CONTACT_EMAIL = 'espressostreetltd@gmail.com'
export const INSTAGRAM_HANDLE = '@espressostreet_'
export const INSTAGRAM_URL = 'https://www.instagram.com/espressostreet_/'
export const TIKTOK_URL = 'https://www.tiktok.com/@espressostreet_'
export const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Victoria+Park+Road%2C+Leicester'
export const COMPANY = { name: 'Espresso Street Ltd', number: '' } // TODO: company number for the footer

/* ---------- types (mirror the Supabase tables) ---------- */
export type Settings = {
  is_open_override: boolean | null
  status_banner: string
  sat_hours: string
  sun_hours: string
  permanent_location: string
}
export type EventRow = {
  id: string
  title: string
  location: string
  event_date: string
  start_time: string | null
  end_time: string | null
  maps_url: string | null
  description: string | null
}
export type MenuItem = {
  id: string
  category: 'classics' | 'signature' | 'matcha' | 'tea' | 'extras'
  name: string
  price: number
  description: string | null
  temps: ('hot' | 'iced')[]
  note: string | null
  is_signature: boolean
  is_available: boolean
  sort_order: number
}

/* ---------- fallbacks (used before data loads or if Supabase is unreachable) ---------- */
export const DEFAULT_SETTINGS: Settings = {
  is_open_override: null,
  status_banner: '',
  sat_hours: '08:00 - 18:30',
  sun_hours: '09:00 - 17:00',
  permanent_location: 'Victoria Park Road, Leicester',
}

/* ---------- featured cans (homepage showcase) ---------- */
export type Can = {
  name: string
  price: number
  description: string
  tag?: string
  photo?: string
  layers?: string[] // bottom → top, used when there is no photo yet
  tint: string
}
export const CANS: Can[] = [
  {
    name: 'Iced Spanish Latte',
    price: 5.0,
    description: 'Rich espresso layered over sweet condensed milk and chilled whole milk.',
    tag: 'Crowd favourite',
    photo: '/media/can-spanish.webp',
    tint: '#C98B4E',
  },
  {
    name: 'White Chocolate Matcha',
    price: 5.5,
    description: 'Ceremonial Uji matcha floating on velvety white chocolate milk cream.',
    tag: 'Super smooth',
    photo: '/media/can-wcm.webp',
    tint: '#7FA14A',
  },
  {
    name: 'Mango Matcha',
    price: 5.5,
    description: 'Real sweet mango purée base, a creamy milk layer and intense ceremonial matcha on top.',
    tag: 'Summer hit',
    layers: ['#F4A51C', '#FBF1DF', '#7EA43F'],
    tint: '#F4A51C',
  },
  {
    name: 'Iced Honeycomb Latte',
    price: 5.0,
    description: 'Golden honeycomb syrup, double espresso and cold milk over ice.',
    photo: '/media/can-honeycomb.webp',
    tint: '#D8962E',
  },
  {
    name: 'Iced Mocha',
    price: 4.8,
    description: 'Dark chocolate ganache drizzle, double espresso and chilled milk.',
    photo: '/media/can-mocha.webp',
    tint: '#6B3B22',
  },
]

/* ---------- hooks ---------- */
export function useSettings() {
  const [s, set] = useState<Settings>(DEFAULT_SETTINGS)
  useEffect(() => {
    if (!supabase) return
    let live = true
    supabase
      .from('business_settings')
      .select('is_open_override,status_banner,sat_hours,sun_hours,permanent_location')
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (live && data) set(data as Settings)
      })
    return () => {
      live = false
    }
  }, [])
  return s
}

export function useEvents(limit = 6) {
  const [rows, set] = useState<EventRow[] | null>(null)
  useEffect(() => {
    if (!supabase) {
      set([])
      return
    }
    let live = true
    const today = new Date().toISOString().slice(0, 10)
    supabase
      .from('scheduled_events')
      .select('id,title,location,event_date,start_time,end_time,maps_url,description')
      .gte('event_date', today)
      .order('event_date')
      .limit(limit)
      .then(({ data, error }) => {
        if (live) set(error ? [] : ((data ?? []) as EventRow[]))
      })
    return () => {
      live = false
    }
  }, [limit])
  return rows
}

/* ---------- menu (fallback mirrors the Supabase seed from the A2 menu) ---------- */
export const CATEGORIES: { id: MenuItem['category']; label: string; note?: string }[] = [
  { id: 'classics', label: 'Classics' },
  { id: 'signature', label: 'Signatures', note: 'Hot or iced' },
  { id: 'matcha', label: 'Matcha', note: 'Hot or iced, ceremonial grade' },
  { id: 'tea', label: 'Tea' },
  { id: 'extras', label: 'Extras' },
]

let _n = 0
const mi = (category: MenuItem['category'], name: string, price: number, description: string | null, temps: ('hot' | 'iced')[], is_signature = false, note: string | null = null): MenuItem => ({
  id: `local-${++_n}`, category, name, price, description, temps, note, is_signature, is_available: true, sort_order: _n,
})
export const MENU: MenuItem[] = [
  mi('classics', 'Espresso', 2.7, 'Double shot, pulled on the Linea Mini', ['hot']),
  mi('classics', 'Macchiato', 3.0, 'Espresso marked with foam', ['hot']),
  mi('classics', 'Cortado', 3.3, 'Equal parts espresso and silky milk', ['hot']),
  mi('classics', 'Flat White', 3.8, 'Double shot, velvety microfoam', ['hot']),
  mi('classics', 'Americano', 3.2, 'Espresso lengthened with hot water', ['hot', 'iced']),
  mi('classics', 'Latte', 3.9, 'Espresso and steamed milk', ['hot', 'iced']),
  mi('classics', 'Cappuccino', 3.9, 'Espresso under a cloud of foam', ['hot']),
  mi('signature', 'Dirty Chaii', 4.9, 'Spiced chai with a shot of espresso', ['hot', 'iced'], true),
  mi('signature', 'Spanish Latte', 5.0, 'Espresso layered over sweet condensed milk and chilled whole milk', ['hot', 'iced'], true, 'Crowd favourite'),
  mi('signature', 'Pistachio Latte', 4.9, 'Nutty, creamy and a little sweet', ['hot', 'iced']),
  mi('signature', 'Honeycomb Latte', 5.0, 'Golden honeycomb syrup, double espresso, cold milk', ['hot', 'iced'], true),
  mi('signature', 'Mocha', 4.8, 'Dark chocolate, double espresso, milk', ['hot', 'iced']),
  mi('signature', 'White Mocha', 4.8, 'White chocolate and espresso', ['hot', 'iced']),
  mi('signature', 'Hot Chocolate', 4.0, 'Rich and velvety', ['hot']),
  mi('matcha', 'Vanilla Matcha', 5.5, 'Ceremonial matcha with vanilla', ['hot', 'iced']),
  mi('matcha', 'Street Matcha', 5.5, 'Our house matcha', ['hot', 'iced'], true),
  mi('matcha', 'White Chocolate Matcha', 5.5, 'Ceremonial Uji matcha over white chocolate milk cream', ['hot', 'iced'], true, 'Super smooth'),
  mi('matcha', 'Mango Matcha', 5.5, 'Mango purée base, creamy milk, ceremonial matcha on top', ['hot', 'iced'], false, 'Summer hit'),
  mi('tea', 'English Breakfast', 2.5, null, ['hot']),
  mi('tea', 'Karak Tea (Large)', 3.0, 'Strong, spiced and milky', ['hot']),
  mi('extras', 'Extra Shot', 1.2, null, ['hot', 'iced']),
  mi('extras', 'Alternative Milk', 0.4, 'Oat or almond', ['hot', 'iced']),
  mi('extras', 'Syrups', 0.5, null, ['hot', 'iced']),
]

export function useMenu() {
  const [rows, set] = useState<MenuItem[]>(MENU)
  useEffect(() => {
    if (!supabase) return
    let live = true
    supabase
      .from('menu_items')
      .select('id,category,name,price,description,temps,note,is_signature,is_available,sort_order')
      .order('sort_order')
      .then(({ data, error }) => {
        if (live && !error && data?.length) set(data.map((r) => ({ ...r, price: Number(r.price) })) as MenuItem[])
      })
    return () => {
      live = false
    }
  }, [])
  return rows
}

/* ---------- shop ---------- */
export type Product = {
  id: string
  name: string
  description: string | null
  price: number | null // null = price not set yet ("Price TBC")
  image_url: string | null
  options: string[]
  option_prices: Record<string, number>
  badge: string | null
  status: 'in_stock' | 'pre_order' | 'coming_soon' | 'sold_out'
  sort_order: number
}

export const SHOP: Product[] = [
  { id: 'local-beans', name: 'Espresso St Signature Roast', description: 'The beans we pour from the van, roasted for espresso and milk drinks.', price: null, image_url: null, options: ['250g', '1kg'], option_prices: {}, badge: 'House blend', status: 'coming_soon', sort_order: 1 },
  { id: 'local-matcha', name: 'Ceremonial Grade Uji Matcha', description: 'The same ceremonial matcha that goes into our layered cans.', price: null, image_url: null, options: ['50g', '100g'], option_prices: {}, badge: 'Ceremonial', status: 'coming_soon', sort_order: 2 },
  { id: 'local-tee', name: 'Heavyweight Barista Tee', description: 'Heavyweight cotton with the Espresso St wordmark.', price: null, image_url: null, options: ['S', 'M', 'L', 'XL'], option_prices: {}, badge: 'Merch', status: 'coming_soon', sort_order: 3 },
  { id: 'local-tumbler', name: 'Espresso St Cold-Drink Tumbler', description: 'Clear branded can-style tumbler for iced drinks at home.', price: null, image_url: null, options: ['16oz'], option_prices: {}, badge: 'Merch', status: 'coming_soon', sort_order: 4 },
  { id: 'local-cap', name: 'Embroidered Van Cap', description: 'Dad cap with our red HY van embroidered on the front.', price: null, image_url: '/media/cap-black.webp', options: ['Black', 'Cream'], option_prices: {}, badge: 'Merch', status: 'coming_soon', sort_order: 5 },
]

export function useShop() {
  const [rows, set] = useState<Product[]>(SHOP)
  useEffect(() => {
    if (!supabase) return
    let live = true
    supabase
      .from('shop_products')
      .select('id,name,description,price,image_url,options,option_prices,badge,status,sort_order')
      .order('sort_order')
      .then(({ data, error }) => {
        if (live && !error && data?.length) set(data.map((r) => ({ ...r, price: r.price == null ? null : Number(r.price) })) as Product[])
      })
    return () => {
      live = false
    }
  }, [])
  return rows
}

/** Price for a chosen option, falling back to the product's base price. */
export const priceFor = (p: Product, opt: string | null) => {
  const v = opt != null ? p.option_prices?.[opt] : undefined
  return v != null ? Number(v) : p.price
}
/** Lowest price across options (for "from £x"). */
export const fromPrice = (p: Product) => {
  const all = [p.price, ...Object.values(p.option_prices ?? {}).map(Number)].filter((x): x is number => x != null && !isNaN(x))
  return all.length ? Math.min(...all) : null
}

/* ---------- Catering page: fill these in and the sections appear ---------- */

/** Real quotes from customers, with their permission. Empty = the section is hidden. */
export const TESTIMONIALS: { quote: string; name: string; event: string }[] = []

/** e.g. 'Event bookings from £250'. Empty = not shown. */
export const PRICE_FROM = ''

/** Only answers we know are true. Confirmed 5 Dec: notice (30+ days), 5-star hygiene, fully insured, 48-hour replies. No starting price or drinks-per-hour (Ahmed's choice). */
export const FAQ: { q: string; a: string }[] = [
  { q: 'Do you need power or water at the venue?', a: 'No. The van runs on its own battery system and arrives ready to serve, so there’s no hook-up and no generator.' },
  { q: 'Is the van noisy?', a: 'No. With no generator it runs silent, so we can set up right next to your guests.' },
  { q: 'How far will you travel?', a: 'We’re based in Leicester and cover the Midlands as standard. Further afield, anywhere in the UK, on request.' },
  { q: 'What drinks can you serve?', a: 'Anything from our menu, hot or iced: classics, signature lattes, ceremonial matcha and tea. Iced drinks come sealed in our clear cans.' },
  { q: 'Can you cater for dairy-free guests?', a: 'Yes. We carry oat and almond milk. For allergies, tell us in the booking form and we’ll go through what’s in each drink.' },
  { q: 'How much notice do you need?', a: 'Ideally 30 days or more, so we can plan your event properly. If your date is sooner, send a booking request and we’ll check if we’re free.' },
  { q: 'Are you insured and hygiene rated?', a: 'Yes. We’re fully insured and have a 5-star food hygiene rating.' },
  { q: 'How quickly will I hear back?', a: 'We reply to every booking request within 48 hours.' },
  { q: 'How much does it cost?', a: 'Every event is priced individually, based on location, hours and guest count. Send a booking request and we’ll reply with an itemised quote.' },
]
