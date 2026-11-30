import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '../lib/utils'

export const input =
  'h-11 w-full rounded-md border border-espresso/20 bg-white px-3 text-[15px] outline-none transition-colors focus:border-espresso disabled:bg-steel'

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-[14px] font-semibold">
        {label}
        {hint && <span className="ml-1 font-normal text-espresso-soft">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

export function Panel({ title, intro, action, children }: { title: string; intro?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[52px]">{title}</h1>
          {intro && <p className="mt-1 max-w-prose text-espresso-soft">{intro}</p>}
        </div>
        {action}
      </div>
      <div className="mt-8">{children}</div>
    </section>
  )
}

/** Small toast for save results. */
export type Note = { kind: 'ok' | 'err'; text: string } | null
export function Toast({ note, onDone }: { note: Note; onDone: () => void }) {
  useEffect(() => {
    if (!note) return
    const t = window.setTimeout(onDone, note.kind === 'ok' ? 2500 : 6000)
    return () => window.clearTimeout(t)
  }, [note, onDone])
  if (!note) return null
  return (
    <div role="status" className={cn('fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-md px-5 py-3 text-[15px] font-semibold shadow-xl', note.kind === 'ok' ? 'bg-espresso text-white' : 'bg-red text-white')}>
      {note.text}
    </div>
  )
}

export function useToast() {
  const [note, setNote] = useState<Note>(null)
  return { note, ok: (text: string) => setNote({ kind: 'ok', text }), err: (text: string) => setNote({ kind: 'err', text }), clear: () => setNote(null) }
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-matcha' : 'bg-espresso/20')}
    >
      <span className={cn('absolute left-0 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
    </button>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto p-4">
      <div className="fixed inset-0 bg-espresso/40" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className="relative w-full max-w-[640px] rounded-md bg-white p-6 shadow-2xl sm:p-8">
        <h2 className="text-[26.5px] font-semibold">{title}</h2>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  )
}
