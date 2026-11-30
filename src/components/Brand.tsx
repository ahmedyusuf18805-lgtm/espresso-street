import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { bouncy, cn } from '../lib/utils'

export function Logo({ className, stClass }: { className?: string; stClass?: string }) {
  return (
    <span className={cn('inline-flex items-baseline whitespace-nowrap font-display leading-none tracking-[.02em]', className)} aria-label="Espresso St">
      ESPRESSO
      <span
        className={cn('ml-[.14em] font-marker text-[.78em] text-red underline decoration-[.09em] underline-offset-[.14em]', stClass)}
        aria-hidden="true"
      >
        ST
      </span>
    </span>
  )
}

const STICKER = {
  red: 'bg-red text-white',
  mustard: 'bg-mustard text-asphalt',
  cream: 'bg-cream text-asphalt',
  dark: 'bg-asphalt text-cream',
}

/** Round stamp / sticker badge that tilts on hover. */
export function Sticker({
  children,
  color = 'mustard',
  rotate = -8,
  size = 110,
  className,
}: {
  children: ReactNode
  color?: keyof typeof STICKER
  rotate?: number
  size?: number
  className?: string
}) {
  return (
    <motion.div
      className={cn('grid select-none place-items-center rounded-full border-[3px] border-asphalt text-center shadow-push-sm', STICKER[color], className)}
      style={{ width: size, height: size, rotate }}
      whileHover={{ rotate: rotate + 14, scale: 1.08 }}
      transition={bouncy}
    >
      <div className="relative grid h-[84%] w-[84%] place-items-center rounded-full border-2 border-dashed border-black/25 px-2 font-display text-[15px] leading-[.95] tracking-wide" style={{ fontSize: size * 0.15 }}>
        {children}
      </div>
    </motion.div>
  )
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn('script mb-2 -rotate-2 text-[28px] text-red sm:text-[32px]', className)}>{children}</p>
}
