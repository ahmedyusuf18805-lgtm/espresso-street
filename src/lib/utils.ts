import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export const gbp = (v: number | null | undefined) => (v == null ? 'TBC' : `£${Number(v).toFixed(2)}`)

/** Spring used for playful UI motion across the site (from the brief). */
export const bouncy = { type: 'spring', stiffness: 260, damping: 20 } as const
