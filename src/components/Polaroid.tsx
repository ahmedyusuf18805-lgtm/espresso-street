import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '../lib/utils'

/**
 * Instant-photo frame: white border, deeper bottom lip for a handwritten caption.
 * Rises into view and settles into its tilt the first time it's scrolled to,
 * then straightens on hover.
 */
export default function Polaroid({
  children,
  caption,
  tilt = 0,
  small,
  className,
  immediate,
}: {
  children: ReactNode
  caption?: ReactNode
  tilt?: number
  small?: boolean
  className?: string
  /** animate on load instead of on scroll (for page-top photos) */
  immediate?: boolean
}) {
  const reduce = useReducedMotion()
  const end = { opacity: 1, y: 0, scale: 1, rotate: tilt }
  return (
    <motion.figure
      className={cn(
        'polaroid relative bg-white shadow-[0_1px_2px_rgba(36,23,15,.12),0_18px_36px_-18px_rgba(36,23,15,.45)]',
        small ? 'p-2 pb-2' : 'p-3 pb-3 sm:p-4 sm:pb-4',
        className,
      )}
      initial={reduce ? { rotate: tilt } : { opacity: 0, y: 90, scale: 0.92, rotate: -tilt * 2 }}
      {...(immediate ? { animate: end } : { whileInView: end, viewport: { once: true, margin: '0px 0px -15% 0px' } })}
      whileHover={{ rotate: 0, transition: { duration: 0.3 } }}
      transition={{ duration: 1.3, delay: immediate ? 0.35 : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="overflow-hidden bg-steel">
        <motion.div
          initial={reduce ? false : { scale: 1.18 }}
          {...(immediate ? { animate: { scale: 1 } } : { whileInView: { scale: 1 }, viewport: { once: true, margin: '0px 0px -15% 0px' } })}
          transition={{ duration: 1.6, delay: immediate ? 0.35 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </div>
      {caption ? (
        <figcaption className={cn('font-hand leading-tight text-espresso', small ? 'pt-2 text-[15px]' : 'pt-3 text-[19px] sm:pt-4 sm:text-[21px]')}>{caption}</figcaption>
      ) : (
        !small && <div className="h-8 sm:h-10" aria-hidden="true" />
      )}
    </motion.figure>
  )
}
