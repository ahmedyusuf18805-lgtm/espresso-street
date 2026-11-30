import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Download, Pencil, Plus, Trash2, Upload } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { CATEGORIES, type EventRow, type MenuItem, type Product } from '../lib/data'
import { cn, gbp } from '../lib/utils'
import { Field, Modal, Panel, Toast, Toggle, input, useToast } from './ui'

const db = () => supabase!

/* ======================= Status & hours ======================= */
type SettingsRow = { id: string; is_open_override: boolean | null; status_banner: string; sat_hours: string; sun_hours: string; permanent_location: string }

export function StatusPanel() {
  const t = useToast()
  const [s, set] = useState<SettingsRow | null>(null)
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    db()
      .from('business_settings')
      .select('id,is_open_override,status_banner,sat_hours,sun_hours,permanent_location')
      .limit(1)
      .maybeSingle()
      .then(({ data }) => set(data as SettingsRow))
  }, [])
  if (!s) return <p className="text-espresso-soft">Loading…</p>

  const mode = s.is_open_override === null ? 'auto' : s.is_open_override ? 'open' : 'closed'
  const hoursOk = (h: string) => /^\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2}$/.test(h.trim())

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!s) return
    if (!hoursOk(s.sat_hours) || !hoursOk(s.sun_hours)) return t.err('Write hours like 08:00 - 18:30.')
    setSaving(true)
    const { error } = await db()
      .from('business_settings')
      .update({ is_open_override: s.is_open_override, status_banner: s.status_banner.trim(), sat_hours: s.sat_hours.trim(), sun_hours: s.sun_hours.trim(), permanent_location: s.permanent_location.trim() })
      .eq('id', s.id)
    setSaving(false)
    error ? t.err('Couldn’t save. Check your connection and try again.') : t.ok('Status and hours saved')
  }

  return (
    <Panel title="Status & hours" intro="What the open/closed badge says across the site, and your weekend hours.">
      <form onSubmit={save} className="max-w-[640px] space-y-8">
        <fieldset>
          <legend className="text-[17px] font-semibold">Open / closed badge</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {(
              [
                ['auto', 'Automatic', 'Follows the hours below'],
                ['open', 'Open now', 'Show open, whatever the time'],
                ['closed', 'Closed today', 'For weather or sell-outs'],
              ] as const
            ).map(([v, l, d]) => (
              <label key={v} className={cn('cursor-pointer rounded-md border p-3', mode === v ? (v === 'closed' ? 'border-red ring-1 ring-red' : 'border-espresso ring-1 ring-espresso') : 'border-espresso/20')}>
                <input type="radio" name="mode" className="sr-only" checked={mode === v} onChange={() => set({ ...s, is_open_override: v === 'auto' ? null : v === 'open' })} />
                <span className="block font-semibold">{l}</span>
                <span className="text-[14px] text-espresso-soft">{d}</span>
              </label>
            ))}
          </div>
          {mode !== 'auto' && (
            <Field label="Badge message" hint="(optional)" className="mt-4">
              <input
                className={input}
                maxLength={60}
                value={s.status_banner}
                onChange={(e) => set({ ...s, status_banner: e.target.value })}
                placeholder={mode === 'closed' ? 'e.g. Closed today, back next weekend' : 'e.g. Open late tonight'}
              />
            </Field>
          )}
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Saturday hours">
            <input className={input} value={s.sat_hours} onChange={(e) => set({ ...s, sat_hours: e.target.value })} placeholder="08:00 - 18:30" />
          </Field>
          <Field label="Sunday hours">
            <input className={input} value={s.sun_hours} onChange={(e) => set({ ...s, sun_hours: e.target.value })} placeholder="09:00 - 17:00" />
          </Field>
          <Field label="Weekend pitch" className="sm:col-span-2">
            <input className={input} value={s.permanent_location} onChange={(e) => set({ ...s, permanent_location: e.target.value })} />
          </Field>
        </div>
        <button className="btn btn-red" disabled={saving}>
          {saving ? 'Saving…' : 'Save status and hours'}
        </button>
      </form>
      <Toast note={t.note} onDone={t.clear} />
    </Panel>
  )
}

/* ======================= Pop-ups & events ======================= */
type Ev = EventRow & { is_published: boolean }
const emptyEv = (): Ev => ({ id: '', title: '', location: '', event_date: '', start_time: '', end_time: '', maps_url: '', description: '', is_published: true })

export function EventsPanel() {
  const t = useToast()
  const [rows, setRows] = useState<Ev[] | null>(null)
  const [edit, setEdit] = useState<Ev | null>(null)
  const load = useCallback(() => {
    db()
      .from('scheduled_events')
      .select('id,title,location,event_date,start_time,end_time,maps_url,description,is_published')
      .order('event_date', { ascending: false })
      .then(({ data }) => setRows((data as Ev[]) ?? []))
  }, [])
  useEffect(load, [load])
  const today = new Date().toISOString().slice(0, 10)

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!edit) return
    if (!edit.title.trim() || !edit.location.trim() || !edit.event_date) return t.err('Add a title, location and date.')
    const row = { ...edit, title: edit.title.trim(), location: edit.location.trim(), start_time: edit.start_time || null, end_time: edit.end_time || null, maps_url: edit.maps_url?.trim() || null, description: edit.description?.trim() || null }
    const { id, ...rest } = row
    const { error } = id ? await db().from('scheduled_events').update(rest).eq('id', id) : await db().from('scheduled_events').insert(rest)
    if (error) return t.err('Couldn’t save the event. Try again.')
    t.ok(id ? 'Event updated' : 'Event added')
    setEdit(null)
    load()
  }
  async function remove(ev: Ev) {
    if (!window.confirm(`Delete “${ev.title}”? This can’t be undone.`)) return
    const { error } = await db().from('scheduled_events').delete().eq('id', ev.id)
    error ? t.err('Couldn’t delete the event.') : (t.ok('Event deleted'), load())
  }

  const fmt = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <Panel
      title="Pop-ups & events"
      intro="Car meets, festivals and rallies. Published upcoming events show under “Pop-ups and shows” on the homepage."
      action={
        <button className="btn btn-red" onClick={() => setEdit(emptyEv())}>
          <Plus size={18} className="mr-1.5" /> Add event
        </button>
      }
    >
      {rows === null ? (
        <p className="text-espresso-soft">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-md bg-steel p-5 text-espresso-soft">No events yet. Add your first pop-up and it will appear on the homepage.</p>
      ) : (
        <ul className="divide-y divide-steel-line border-y border-steel-line">
          {rows.map((ev) => (
            <li key={ev.id} className={cn('flex flex-wrap items-center gap-4 py-4', ev.event_date < today && 'opacity-50')}>
              <span className="w-36 font-semibold tabular-nums">{fmt(ev.event_date)}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{ev.title}</span>
                <span className="text-[14px] text-espresso-soft">
                  {ev.location}
                  {ev.start_time ? `, ${ev.start_time}${ev.end_time ? `–${ev.end_time}` : ''}` : ''}
                </span>
              </span>
              {!ev.is_published && <span className="rounded bg-steel px-2 py-0.5 text-[13px] font-semibold">Hidden</span>}
              {ev.event_date < today && <span className="text-[13px] text-espresso-soft">Past</span>}
              <button className="grid h-10 w-10 place-items-center rounded-md hover:bg-steel" onClick={() => setEdit({ ...ev, start_time: ev.start_time ?? '', end_time: ev.end_time ?? '', maps_url: ev.maps_url ?? '', description: ev.description ?? '' })} aria-label={`Edit ${ev.title}`}>
                <Pencil size={17} />
              </button>
              <button className="grid h-10 w-10 place-items-center rounded-md text-red hover:bg-red/10" onClick={() => remove(ev)} aria-label={`Delete ${ev.title}`}>
                <Trash2 size={17} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {edit && (
        <Modal title={edit.id ? 'Edit event' : 'Add event'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Event name" className="sm:col-span-2">
              <input className={input} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="e.g. Cars & Coffee Leicester" />
            </Field>
            <Field label="Location" className="sm:col-span-2">
              <input className={input} value={edit.location} onChange={(e) => setEdit({ ...edit, location: e.target.value })} placeholder="Venue or town" />
            </Field>
            <Field label="Date">
              <input type="date" className={input} value={edit.event_date} onChange={(e) => setEdit({ ...edit, event_date: e.target.value })} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Starts" hint="(optional)">
                <input type="time" className={input} value={edit.start_time ?? ''} onChange={(e) => setEdit({ ...edit, start_time: e.target.value })} />
              </Field>
              <Field label="Ends" hint="(optional)">
                <input type="time" className={input} value={edit.end_time ?? ''} onChange={(e) => setEdit({ ...edit, end_time: e.target.value })} />
              </Field>
            </div>
            <Field label="Google Maps link" hint="(optional)" className="sm:col-span-2">
              <input type="url" className={input} value={edit.maps_url ?? ''} onChange={(e) => setEdit({ ...edit, maps_url: e.target.value })} placeholder="https://maps.app.goo.gl/…" />
            </Field>
            <Field label="Description" hint="(optional)" className="sm:col-span-2">
              <textarea rows={3} className={cn(input, 'h-auto py-2')} value={edit.description ?? ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            </Field>
            <div className="flex items-center gap-3 sm:col-span-2">
              <Toggle checked={edit.is_published} onChange={(v) => setEdit({ ...edit, is_published: v })} label="Show on the website" />
              <span className="text-[15px]">Show on the website</span>
            </div>
            <div className="flex gap-3 pt-2 sm:col-span-2">
              <button className="btn btn-red">{edit.id ? 'Save changes' : 'Add event'}</button>
              <button type="button" className="btn btn-line" onClick={() => setEdit(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}
      <Toast note={t.note} onDone={t.clear} />
    </Panel>
  )
}

/* ======================= Menu ======================= */
const emptyItem = (category: MenuItem['category'], sort: number): MenuItem => ({ id: '', category, name: '', price: 0, description: '', temps: ['hot'], note: '', is_signature: false, is_available: true, sort_order: sort })

export function MenuPanel() {
  const t = useToast()
  const [rows, setRows] = useState<MenuItem[] | null>(null)
  const [edit, setEdit] = useState<MenuItem | null>(null)
  const [priceText, setPriceText] = useState('')
  const load = useCallback(() => {
    db()
      .from('menu_items')
      .select('*')
      .order('sort_order')
      .then(({ data }) => setRows(((data as MenuItem[]) ?? []).map((r) => ({ ...r, price: Number(r.price) }))))
  }, [])
  useEffect(load, [load])

  async function toggleAvailable(m: MenuItem, v: boolean) {
    setRows((r) => r?.map((x) => (x.id === m.id ? { ...x, is_available: v } : x)) ?? null)
    const { error } = await db().from('menu_items').update({ is_available: v }).eq('id', m.id)
    if (error) {
      t.err('Couldn’t update. Try again.')
      load()
    } else t.ok(v ? `${m.name} is back on` : `${m.name} marked as not available`)
  }
  function open(m: MenuItem) {
    setEdit({ ...m, description: m.description ?? '', note: m.note ?? '' })
    setPriceText(m.price ? m.price.toFixed(2) : '')
  }
  async function save(e: FormEvent) {
    e.preventDefault()
    if (!edit) return
    const price = Number(priceText.replace('£', ''))
    if (!edit.name.trim()) return t.err('Give the drink a name.')
    if (!priceText || isNaN(price) || price < 0 || price > 999) return t.err('Enter a price like 3.80.')
    if (!edit.temps.length) return t.err('Choose hot, iced or both.')
    const { id, ...rest } = { ...edit, name: edit.name.trim(), price: Math.round(price * 100) / 100, description: edit.description?.trim() || null, note: edit.note?.trim() || null }
    const { error } = id ? await db().from('menu_items').update(rest).eq('id', id) : await db().from('menu_items').insert(rest)
    if (error) return t.err('Couldn’t save the drink. Try again.')
    t.ok(id ? 'Drink updated' : 'Drink added')
    setEdit(null)
    load()
  }
  async function remove(m: MenuItem) {
    if (!window.confirm(`Delete ${m.name} from the menu? This can’t be undone. To hide it for a day, switch it off instead.`)) return
    const { error } = await db().from('menu_items').delete().eq('id', m.id)
    error ? t.err('Couldn’t delete.') : (t.ok(`${m.name} deleted`), setEdit(null), load())
  }

  return (
    <Panel title="Menu" intro="Prices, descriptions and what’s available today. Switch a drink off to show it as “Not available today”.">
      {rows === null ? (
        <p className="text-espresso-soft">Loading…</p>
      ) : (
        <div className="space-y-12">
          {CATEGORIES.map((c) => {
            const items = rows.filter((m) => m.category === c.id)
            return (
              <div key={c.id}>
                <div className="flex items-center justify-between border-b-2 border-espresso pb-2">
                  <h2 className="display text-[33px]">{c.label}</h2>
                  <button
                    className="inline-flex items-center gap-1 text-[15px] font-semibold text-red hover:underline"
                    onClick={() => {
                      setEdit(emptyItem(c.id, Math.max(0, ...rows.map((r) => r.sort_order)) + 1))
                      setPriceText('')
                    }}
                  >
                    <Plus size={16} /> Add to {c.label.toLowerCase()}
                  </button>
                </div>
                <ul className="divide-y divide-steel-line">
                  {items.map((m) => (
                    <li key={m.id} className={cn('flex items-center gap-4 py-3', !m.is_available && 'text-espresso-soft')}>
                      <Toggle checked={m.is_available} onChange={(v) => toggleAvailable(m, v)} label={`${m.name} available`} />
                      <span className="min-w-0 flex-1">
                        <span className="font-semibold">{m.name}</span>
                        {m.is_signature && <span className="ml-2 text-red">★</span>}
                        <span className="ml-2 text-[14px] text-espresso-soft">{m.temps.join(' / ')}</span>
                      </span>
                      <span className="font-semibold tabular-nums">{gbp(m.price)}</span>
                      <button className="grid h-10 w-10 place-items-center rounded-md hover:bg-steel" onClick={() => open(m)} aria-label={`Edit ${m.name}`}>
                        <Pencil size={17} />
                      </button>
                    </li>
                  ))}
                  {items.length === 0 && <li className="py-3 text-espresso-soft">Nothing in this section yet.</li>}
                </ul>
              </div>
            )
          })}
        </div>
      )}

      {edit && (
        <Modal title={edit.id ? `Edit ${edit.name}` : 'Add a drink'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name">
              <input className={input} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            </Field>
            <Field label="Price (£)">
              <input className={input} inputMode="decimal" value={priceText} onChange={(e) => setPriceText(e.target.value)} placeholder="3.80" />
            </Field>
            <Field label="Section">
              <select className={input} value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as MenuItem['category'] })}>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <fieldset className="flex flex-col gap-1.5">
              <legend className="text-[14px] font-semibold">Served</legend>
              <div className="flex h-11 items-center gap-5">
                {(['hot', 'iced'] as const).map((v) => (
                  <label key={v} className="flex items-center gap-2 text-[15px] capitalize">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-espresso"
                      checked={edit.temps.includes(v)}
                      onChange={(e) => setEdit({ ...edit, temps: e.target.checked ? [...new Set([...edit.temps, v])] : edit.temps.filter((x) => x !== v) })}
                    />
                    {v}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Description" hint="(optional)" className="sm:col-span-2">
              <input className={input} value={edit.description ?? ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            </Field>
            <Field label="Handwritten note" hint="(optional, e.g. Crowd favourite)" className="sm:col-span-2">
              <input className={input} maxLength={30} value={edit.note ?? ''} onChange={(e) => setEdit({ ...edit, note: e.target.value })} />
            </Field>
            <label className="flex items-center gap-3 sm:col-span-2">
              <Toggle checked={edit.is_signature} onChange={(v) => setEdit({ ...edit, is_signature: v })} label="Favourite" />
              <span className="text-[15px]">Show a red star (one of our favourites)</span>
            </label>
            <div className="flex flex-wrap gap-3 pt-2 sm:col-span-2">
              <button className="btn btn-red">{edit.id ? 'Save changes' : 'Add drink'}</button>
              <button type="button" className="btn btn-line" onClick={() => setEdit(null)}>
                Cancel
              </button>
              {edit.id && (
                <button type="button" className="btn ml-auto text-red hover:bg-red/10" onClick={() => remove(edit)}>
                  Delete drink
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
      <Toast note={t.note} onDone={t.clear} />
    </Panel>
  )
}

/* ======================= Shop ======================= */
const STATUSES: [Product['status'], string][] = [
  ['in_stock', 'In stock'],
  ['pre_order', 'Pre-order'],
  ['coming_soon', 'Coming soon'],
  ['sold_out', 'Sold out'],
]
type ProdEdit = Product & { priceText: string; optionsText: string; optionPriceText: Record<string, string> }
const emptyProd = (sort: number): ProdEdit => ({ id: '', name: '', description: '', price: null, image_url: null, options: [], option_prices: {}, badge: null, status: 'coming_soon', sort_order: sort, priceText: '', optionsText: '', optionPriceText: {} })

export function ShopPanel() {
  const t = useToast()
  const [rows, setRows] = useState<Product[] | null>(null)
  const [edit, setEdit] = useState<ProdEdit | null>(null)
  const [uploading, setUploading] = useState(false)
  const load = useCallback(() => {
    db()
      .from('shop_products')
      .select('id,name,description,price,image_url,options,option_prices,badge,status,sort_order')
      .order('sort_order')
      .then(({ data }) => setRows(((data as Product[]) ?? []).map((r) => ({ ...r, price: r.price == null ? null : Number(r.price) }))))
  }, [])
  useEffect(load, [load])

  const opts = useMemo(() => (edit ? edit.optionsText.split(',').map((s) => s.trim()).filter(Boolean) : []), [edit])

  function open(p: Product) {
    setEdit({
      ...p,
      description: p.description ?? '',
      priceText: p.price != null ? p.price.toFixed(2) : '',
      optionsText: p.options.join(', '),
      optionPriceText: Object.fromEntries(Object.entries(p.option_prices ?? {}).map(([k, v]) => [k, Number(v).toFixed(2)])),
    })
  }

  async function upload(file: File) {
    if (!edit) return
    if (file.size > 8 * 1024 * 1024) return t.err('That photo is over 8 MB. Try a smaller one.')
    setUploading(true)
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const path = `${crypto.randomUUID()}.${ext}`
    const { error } = await db().storage.from('product-images').upload(path, file, { contentType: file.type, upsert: false })
    setUploading(false)
    if (error) return t.err('Upload failed. Use a JPG, PNG or WebP under 8 MB.')
    const { data } = db().storage.from('product-images').getPublicUrl(path)
    setEdit({ ...edit, image_url: data.publicUrl })
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (!edit) return
    if (!edit.name.trim()) return t.err('Give the product a name.')
    const parse = (v: string) => (v.trim() === '' ? null : Number(v.replace('£', '')))
    const price = parse(edit.priceText)
    if (price != null && (isNaN(price) || price < 0)) return t.err('Enter a price like 12.00, or leave it blank for “Price TBC”.')
    const option_prices: Record<string, number> = {}
    for (const o of opts) {
      const v = parse(edit.optionPriceText[o] ?? '')
      if (v != null) {
        if (isNaN(v) || v < 0) return t.err(`Check the price for ${o}.`)
        option_prices[o] = Math.round(v * 100) / 100
      }
    }
    const hasAnyPrice = price != null || Object.keys(option_prices).length > 0
    if ((edit.status === 'in_stock' || edit.status === 'pre_order') && !hasAnyPrice) return t.err('Add a price before marking it In stock or Pre-order.')
    const row = {
      name: edit.name.trim(),
      description: edit.description?.trim() || null,
      price: price == null ? null : Math.round(price * 100) / 100,
      image_url: edit.image_url,
      options: opts,
      option_prices,
      status: edit.status,
      sort_order: edit.sort_order,
    }
    const { error } = edit.id ? await db().from('shop_products').update(row).eq('id', edit.id) : await db().from('shop_products').insert(row)
    if (error) return t.err('Couldn’t save the product. Try again.')
    t.ok(edit.id ? 'Product updated' : 'Product added')
    setEdit(null)
    load()
  }
  async function remove(p: ProdEdit) {
    if (!window.confirm(`Delete ${p.name} from the shop? This can’t be undone.`)) return
    const { error } = await db().from('shop_products').delete().eq('id', p.id)
    error ? t.err('Couldn’t delete.') : (t.ok(`${p.name} deleted`), setEdit(null), load())
  }
  async function quickStatus(p: Product, status: Product['status']) {
    const priced = p.price != null || Object.keys(p.option_prices ?? {}).length > 0
    if ((status === 'in_stock' || status === 'pre_order') && !priced) return t.err(`Add a price to ${p.name} first.`)
    const { error } = await db().from('shop_products').update({ status }).eq('id', p.id)
    error ? t.err('Couldn’t update.') : (t.ok('Stock updated'), load())
  }

  return (
    <Panel
      title="Shop"
      intro="Prices, sizes, photos and stock. Only products with a price that are In stock or Pre-order can be added to the basket."
      action={
        <button className="btn btn-red" onClick={() => setEdit(emptyProd(Math.max(0, ...(rows ?? []).map((r) => r.sort_order)) + 1))}>
          <Plus size={18} className="mr-1.5" /> Add product
        </button>
      }
    >
      {rows === null ? (
        <p className="text-espresso-soft">Loading…</p>
      ) : (
        <ul className="divide-y divide-steel-line border-y border-steel-line">
          {rows.map((p) => {
            const prices = [p.price, ...Object.values(p.option_prices ?? {}).map(Number)].filter((x): x is number => x != null)
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-steel">{p.image_url && <img src={p.image_url} alt="" className="h-full w-full object-cover" />}</div>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{p.name}</span>
                  <span className="text-[14px] text-espresso-soft">{p.options.join(', ') || 'No options'}</span>
                </span>
                <span className="w-28 text-right font-semibold tabular-nums">{prices.length ? (prices.length > 1 && new Set(prices).size > 1 ? `from ${gbp(Math.min(...prices))}` : gbp(prices[0])) : <span className="text-red">Price TBC</span>}</span>
                <select className={cn(input, 'h-10 w-40')} value={p.status} onChange={(e) => quickStatus(p, e.target.value as Product['status'])} aria-label={`Stock status for ${p.name}`}>
                  {STATUSES.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
                <button className="grid h-10 w-10 place-items-center rounded-md hover:bg-steel" onClick={() => open(p)} aria-label={`Edit ${p.name}`}>
                  <Pencil size={17} />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {edit && (
        <Modal title={edit.id ? `Edit ${edit.name}` : 'Add product'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" className="sm:col-span-2">
              <input className={input} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <textarea rows={3} className={cn(input, 'h-auto py-2')} value={edit.description ?? ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            </Field>
            <div className="flex items-center gap-4 sm:col-span-2">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded bg-steel">{edit.image_url && <img src={edit.image_url} alt="" className="h-full w-full object-cover" />}</div>
              <label className="btn btn-line cursor-pointer">
                <Upload size={16} className="mr-2" />
                {uploading ? 'Uploading…' : edit.image_url ? 'Change photo' : 'Upload photo'}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} disabled={uploading} />
              </label>
              {edit.image_url && (
                <button type="button" className="text-[14px] text-espresso-soft underline" onClick={() => setEdit({ ...edit, image_url: null })}>
                  Remove
                </button>
              )}
            </div>
            <Field label="Sizes or colours" hint="(comma separated)" className="sm:col-span-2">
              <input className={input} value={edit.optionsText} onChange={(e) => setEdit({ ...edit, optionsText: e.target.value })} placeholder="250g, 1kg" />
            </Field>
            <Field label="Price (£)" hint={opts.length > 1 ? '(used when a size has no price of its own)' : '(blank = Price TBC)'} className="sm:col-span-2">
              <input className={input} inputMode="decimal" value={edit.priceText} onChange={(e) => setEdit({ ...edit, priceText: e.target.value })} placeholder="12.00" />
            </Field>
            {opts.length > 1 && (
              <div className="sm:col-span-2">
                <p className="text-[14px] font-semibold">
                  Price per option <span className="font-normal text-espresso-soft">(optional)</span>
                </p>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {opts.map((o) => (
                    <Field key={o} label={o}>
                      <input
                        className={input}
                        inputMode="decimal"
                        value={edit.optionPriceText[o] ?? ''}
                        onChange={(e) => setEdit({ ...edit, optionPriceText: { ...edit.optionPriceText, [o]: e.target.value } })}
                        placeholder={edit.priceText || '—'}
                      />
                    </Field>
                  ))}
                </div>
              </div>
            )}
            <Field label="Stock status" className="sm:col-span-2">
              <select className={input} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as Product['status'] })}>
                {STATUSES.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <div className="flex flex-wrap gap-3 pt-2 sm:col-span-2">
              <button className="btn btn-red" disabled={uploading}>
                {edit.id ? 'Save changes' : 'Add product'}
              </button>
              <button type="button" className="btn btn-line" onClick={() => setEdit(null)}>
                Cancel
              </button>
              {edit.id && (
                <button type="button" className="btn ml-auto text-red hover:bg-red/10" onClick={() => remove(edit)}>
                  Delete product
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}
      <Toast note={t.note} onDone={t.clear} />
    </Panel>
  )
}

/* ======================= Catering enquiries ======================= */
type Lead = {
  id: string
  created_at: string
  full_name: string
  email: string
  phone: string
  event_type: string
  event_date: string
  location: string
  guest_count: number | null
  service_hours: string | null
  notes: string | null
  status: 'new' | 'contacted' | 'booked' | 'declined' | 'archived'
}
const LEAD_STATUS: [Lead['status'], string, string][] = [
  ['new', 'New', 'bg-red text-white'],
  ['contacted', 'Contacted', 'bg-espresso text-white'],
  ['booked', 'Booked', 'bg-matcha text-white'],
  ['declined', 'Declined', 'bg-steel text-espresso-soft'],
  ['archived', 'Archived', 'bg-steel text-espresso-soft'],
]

function toCSV(rows: Lead[]) {
  const cols: (keyof Lead)[] = ['created_at', 'status', 'full_name', 'email', 'phone', 'event_type', 'event_date', 'location', 'guest_count', 'service_hours', 'notes']
  const cell = (v: unknown) => {
    let s = String(v ?? '')
    if (/^[=+\-@]/.test(s)) s = `'${s}` // stop spreadsheet formula injection
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n')
}

export function LeadsPanel() {
  const t = useToast()
  const [rows, setRows] = useState<Lead[] | null>(null)
  const [filter, setFilter] = useState<'all' | Lead['status']>('all')
  const [open, setOpen] = useState<string | null>(null)
  const load = useCallback(() => {
    db()
      .from('catering_enquiries')
      .select('id,created_at,full_name,email,phone,event_type,event_date,location,guest_count,service_hours,notes,status')
      .order('created_at', { ascending: false })
      .then(({ data }) => setRows((data as Lead[]) ?? []))
  }, [])
  useEffect(load, [load])

  const shown = (rows ?? []).filter((r) => filter === 'all' || r.status === filter)
  async function setStatus(l: Lead, status: Lead['status']) {
    setRows((r) => r?.map((x) => (x.id === l.id ? { ...x, status } : x)) ?? null)
    const { error } = await db().from('catering_enquiries').update({ status }).eq('id', l.id)
    error ? (t.err('Couldn’t update.'), load()) : t.ok('Status updated')
  }
  function exportCSV() {
    const blob = new Blob([toCSV(shown)], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `espresso-st-enquiries-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const date = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const received = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  const counts = Object.fromEntries(LEAD_STATUS.map(([s]) => [s, (rows ?? []).filter((r) => r.status === s).length]))

  return (
    <Panel
      title="Catering enquiries"
      intro="Every quote request from the booking form. Click one to see the details."
      action={
        <button className="btn btn-line" onClick={exportCSV} disabled={!shown.length}>
          <Download size={17} className="mr-2" /> Export to CSV
        </button>
      }
    >
      <div className="mb-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Filter enquiries">
        {(['all', ...LEAD_STATUS.map(([s]) => s)] as const).map((s) => (
          <button
            key={s}
            role="radio"
            aria-checked={filter === s}
            onClick={() => setFilter(s)}
            className={cn('h-9 rounded-md px-3.5 text-[14px] font-semibold', filter === s ? 'bg-espresso text-white' : 'bg-steel hover:bg-steel-line')}
          >
            {s === 'all' ? `All (${rows?.length ?? 0})` : `${LEAD_STATUS.find(([v]) => v === s)![1]} (${counts[s] ?? 0})`}
          </button>
        ))}
      </div>
      {rows === null ? (
        <p className="text-espresso-soft">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="rounded-md bg-steel p-5 text-espresso-soft">{rows.length === 0 ? 'No enquiries yet. They’ll appear here as soon as someone sends the booking form.' : 'No enquiries with this status.'}</p>
      ) : (
        <ul className="divide-y divide-steel-line border-y border-steel-line">
          {shown.map((l) => (
            <li key={l.id}>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4">
                <button className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-4 text-left" onClick={() => setOpen(open === l.id ? null : l.id)} aria-expanded={open === l.id}>
                  <span className="w-16 text-[14px] text-espresso-soft">{received(l.created_at)}</span>
                  <span className="font-semibold">{l.full_name}</span>
                  <span className="text-espresso-soft">
                    {l.event_type}, {date(l.event_date)}
                  </span>
                  <span className="text-espresso-soft">{l.location}</span>
                </button>
                <select
                  value={l.status}
                  onChange={(e) => setStatus(l, e.target.value as Lead['status'])}
                  aria-label={`Status for ${l.full_name}`}
                  className={cn('h-9 rounded-md border-0 px-3 text-[14px] font-semibold', LEAD_STATUS.find(([v]) => v === l.status)![2])}
                >
                  {LEAD_STATUS.map(([v, lbl]) => (
                    <option key={v} value={v} className="bg-white text-espresso">
                      {lbl}
                    </option>
                  ))}
                </select>
              </div>
              {open === l.id && (
                <dl className="mb-5 grid gap-x-6 gap-y-2 rounded-md bg-steel p-5 text-[15px] sm:grid-cols-[9rem_1fr]">
                  <dt className="text-espresso-soft">Email</dt>
                  <dd>
                    <a href={`mailto:${l.email}?subject=${encodeURIComponent(`Your Espresso St quote: ${l.event_type}, ${date(l.event_date)}`)}`} className="link">
                      {l.email}
                    </a>
                  </dd>
                  <dt className="text-espresso-soft">Phone</dt>
                  <dd>
                    <a href={`tel:${l.phone.replace(/\s/g, '')}`} className="link">
                      {l.phone}
                    </a>
                  </dd>
                  <dt className="text-espresso-soft">Guests</dt>
                  <dd>{l.guest_count ?? '–'}</dd>
                  <dt className="text-espresso-soft">Service hours</dt>
                  <dd>{l.service_hours || '–'}</dd>
                  <dt className="text-espresso-soft">Notes</dt>
                  <dd className="whitespace-pre-line">{l.notes || '–'}</dd>
                </dl>
              )}
            </li>
          ))}
        </ul>
      )}
      <Toast note={t.note} onDone={t.clear} />
    </Panel>
  )
}
