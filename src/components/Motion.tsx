import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

/*
  One shared motion vocabulary for the whole site, modelled on calm café sites:
  short, eased, never bouncy, and switched off for people who prefer reduced motion.
*/
const EASE = [0.22, 1, 0.36, 1] as const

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

/** Fades content up gently the first time it scrolls into view. */
export function Reveal({ children, delay = 0, className, as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'section' }) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y: 44, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, margin: '0px 0px -22% 0px' }}
      transition={{ duration: 1.1, delay, ease: EASE }}
    >
      {children}
    </M>
  )
}

/** Wraps each route so moving between pages fades instead of jumping. */
export function PageFade({ children, k }: { children: ReactNode; k: string }) {
  const reduce = useReducedMotion()
  return (
    <AnimatePresence mode="wait" initial={false}>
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
