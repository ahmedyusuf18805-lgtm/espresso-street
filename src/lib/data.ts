import { useEffect, useState } from 'react'
import { supabase } from './supabase'

/* ---------- business constants ---------- */
export const CONTACT_EMAIL = 'esspressostreetltd@gmail.com' // TODO: confirm spelling with Ahmed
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
