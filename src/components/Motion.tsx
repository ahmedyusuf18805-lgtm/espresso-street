import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

/*
  One shared motion vocabulary for the whole site, modelled on calm café sites:
  short, eased, never bouncy, and switched off for people who prefer reduced motion.
*/
const EASE = [0.22, 1, 0.36, 1] as const

/**
 * Scroll reveal state for one element.
 * Shows when the element rises past 85% of the screen height, and resets once it has dropped
 * fully back below the screen, so scrolling down again replays it. Leaving off the top keeps it
 * shown, so scrolling back up never reveals blank space.
 */
export function useScrollReveal(trigger = '0px 0px -15% 0px') {
  const ref = useRef<HTMLElement | null>(null)
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduce) {
      setShown(true)
      return
    }
    const show = new IntersectionObserver(([e]) => e.isIntersecting && setShown(true), { rootMargin: trigger })
    const hide = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) setShown(false)
    })
    show.observe(el)
    hide.observe(el)
    return () => {
      show.disconnect()
      hide.disconnect()
    }
  }, [trigger, reduce])
  return [ref, shown, !!reduce] as const
}

/** Page intro: the headline comes into focus from a soft blur, the rest rises after it. */
export function Intro({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

/** Fades one element up as it scrolls into view; replays when you scroll back down to it. */
export function Reveal({ children, delay = 0, className, as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section' | 'tr' }) {
  const [ref, shown, reduce] = useScrollReveal()
  const M = motion[as]
  return (
    <M
      ref={ref as never}
      className={className}
      initial={reduce ? false : 'hidden'}
      animate={shown ? 'shown' : 'hidden'}
      variants={{
        hidden: { opacity: 0, y: 56, filter: 'blur(10px)', transition: { duration: 0 } },
        shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1.1, delay, ease: EASE } },
      }}
    >
      {children}
    </M>
  )
}

/** Wraps each route so moving between pages fades instead of jumping. */
export function PageFade({ children, k }: { children: ReactNode; k: string }) {
  const reduce = useReducedMotion()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={k}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduce ? undefined : { opacity: 0 }}
        transition={{ duration: 0.35, ease: 'easeInOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}

/** Slow crossfade between photos (hero polaroids). Pauses for reduced motion. */
export function Crossfade({ images, interval = 4500, className }: { images: { src: string; alt: string }[]; interval?: number; className?: string }) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduce || images.length < 2) return
    const t = window.setInterval(() => setI((n) => (n + 1) % images.length), interval)
    return () => window.clearInterval(t)
  }, [images.length, interval, reduce])
  return (
    <div className={`relative overflow-hidden ${className ?? ''}`}>
      {images.map((im, n) => (
        <motion.img
          key={im.src}
          src={im.src}
          alt={n === i ? im.alt : ''}
          aria-hidden={n !== i}
          loading={n === 0 ? 'eager' : 'lazy'}
          className="absolute inset-0 h-full w-full object-cover"
          initial={false}
          animate={{ opacity: n === i ? 1 : 0, scale: n === i ? 1 : 1.04 }}
          transition={{ opacity: { duration: 1.2, ease: 'easeInOut' }, scale: { duration: interval / 1000 + 1.2, ease: 'linear' } }}
        />
      ))}
    </div>
  )
}

/** Section headings: each word slides up out of a mask, one after another. */
export function RevealHeading({ children, className, delay = 0 }: { children: string; className?: string; delay?: number }) {
  const [ref, shown, reduce] = useScrollReveal()
  const words = children.split(' ')
  return (
    <motion.h2
      ref={ref as never}
      className={className}
      aria-label={children}
      initial={reduce ? false : 'hidden'}
      animate={shown ? 'shown' : 'hidden'}
      variants={{ hidden: { transition: { duration: 0 } }, shown: { transition: { staggerChildren: 0.09, delayChildren: delay } } }}
    >
      {words.map((w, n) => (
        <span key={n} aria-hidden="true" className="inline-block overflow-hidden pb-[0.06em] align-bottom">
          <motion.span
            className="inline-block"
            variants={{ hidden: { y: '110%', rotate: 4, transition: { duration: 0 } }, shown: { y: '0%', rotate: 0, transition: { duration: 0.95, ease: EASE } } }}
          >
            {w}
          </motion.span>
          {n < words.length - 1 && '\u00a0'}
        </span>
      ))}
    </motion.h2>
  )
}
