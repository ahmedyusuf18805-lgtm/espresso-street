import type { ReactNode } from 'react'
import { cn } from '../lib/utils'

/**
 * Instant-photo frame: white border, deeper bottom lip for a handwritten caption,
 * a slight tilt that straightens on hover.
 */
export default function Polaroid({
  children,
  caption,
  tilt = 0,
  small,
  className,
}: {
  children: ReactNode
  caption?: ReactNode
  tilt?: number
  small?: boolean
  className?: string
}) {
  return (
    <figure
      className={cn(
        'polaroid relative bg-white shadow-[0_1px_2px_rgba(36,23,15,.12),0_18px_36px_-18px_rgba(36,23,15,.45)] transition-transform duration-300 ease-out hover:!rotate-0',
        small ? 'p-2 pb-2' : 'p-3 pb-3 sm:p-4 sm:pb-4',
        className,
      )}
      style={{ rotate: `${tilt}deg` }}
    >
      <div className="overflow-hidden bg-steel">{children}</div>
      {caption ? (
        <figcaption className={cn('font-marker leading-tight text-espresso', small ? 'pt-2 text-[15px]' : 'pt-3 text-[19px] sm:pt-4 sm:text-[21px]')}>{caption}</figcaption>
      ) : (
        !small && <div className="h-8 sm:h-10" aria-hidden="true" />
      )}
    </figure>
  )
}
