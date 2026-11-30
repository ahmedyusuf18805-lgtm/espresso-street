import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useAnimate, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Sticker } from './Brand'
import { useSettings } from '../lib/data'

/*
  Van pull-up sequence, built from Ahmed's red line drawing (two layers:
  van-base.png and van-flap.png, the menu-board hatch cut out on its own).
    1. drive in from off-canvas right, engine rumble (body jitter)
    2. brake: nose dips, suspension rebounds (spring)
    3. hatch swings open, amber headlight glows, steam puffs start
    4. headline stamps in
  The van keeps its final size from the first frame, so nothing shifts.
*/

// positions inside the 860 × 780 drawing, as percentages
const HINGE = { x: '77%', y: '16.8%' }
const LAMP = { left: '32.6%', top: '57.6%' }
const CUPS = [
  { left: '80.6%', top: '26.4%' },
  { left: '84.4%', top: '26.4%' },
  { left: '80.8%', top: '40.6%' },
]

const LINES = [
  { t: 'Craft coffee.', c: 'text-asphalt', r: -2 },
  { t: 'Iconic van.', c: 'text-red', r: 1.5 },
  { t: 'Leicester born.', c: 'text-asphalt', r: -1 },
]

function Steam({ delay }: { delay: number }) {
  return (
    <span className="pointer-events-none absolute -translate-x-1/2 -translate-y-full" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute left-0 top-0 block h-5 w-5 rounded-full bg-white/90 blur-[3px] sm:h-7 sm:w-7"
          initial={{ opacity: 0, y: 0, x: 0, scale: 0.3 }}
          animate={{ opacity: [0, 0.9, 0], y: -70, x: [0, 8, -6, 4], scale: 1.6 }}
          transition={{ delay: delay + i * 0.7, duration: 2.2, repeat: Infinity, repeatDelay: 0.3, ease: 'easeOut' }}
        />
      ))}
    </span>
  )
}

export default function Hero() {
  const reduce = useReducedMotion()
  const s = useSettings()
  const [scope, animate] = useAnimate()
  const [parked, setParked] = useState(!!reduce)

  useEffect(() => {
    if (reduce) {
      setParked(true)
      return
    }
    let cancelled = false
    ;(async () => {
      // 1. drive in with engine rumble
      const rumble = animate('.van-body', { y: [0, -2, 0, -1.5, 0], rotate: [0, -0.25, 0, 0.2, 0] }, { duration: 0.22, repeat: Infinity })
      await animate('.van-rig', { x: ['115%', '0%'] }, { duration: 2.1, ease: [0.12, 0.7, 0.25, 1] })
      rumble.stop()
      if (cancelled) return
      // 2. brake dip + suspension rebound
      await animate('.van-body', { rotate: -2.2, y: 6 }, { duration: 0.16, ease: 'easeOut' })
      animate('.van-body', { rotate: 0, y: 0 }, { type: 'spring', stiffness: 220, damping: 9 })
      // 3. hatch swings open + lamp glows
      await animate('.van-flap', { scaleY: [0, 1], skewX: [-18, 0], opacity: [0, 1] }, { type: 'spring', stiffness: 260, damping: 14, delay: 0.25 })
      if (cancelled) return
      animate('.van-lamp', { opacity: [0, 1, 0.8] }, { duration: 0.6 })
      setParked(true)
    })()
    return () => {
      cancelled = true
    }
  }, [animate, reduce])

  return (
    <section ref={scope} className="relative overflow-hidden">
      {/* halftone backdrop */}
      <div className="halftone halftone-fade pointer-events-none absolute inset-0 text-red/[.13]" />
      <div className="pointer-events-none absolute -left-40 top-24 h-[520px] w-[520px] rounded-full bg-mustard/20 blur-3xl" />

      <div className="wrap relative grid min-h-[calc(100svh-72px)] items-center gap-6 pb-10 pt-8 lg:grid-cols-[1fr_1.15fr] lg:pb-16">
        {/* copy */}
        <div className="relative z-10 order-2 lg:order-1">
          <h1 className="h-display text-[clamp(60px,6vw,104px)] lg:whitespace-nowrap" aria-label="Craft coffee. Iconic van. Leicester born.">
            {LINES.map((l, i) => (
              <motion.span
                key={l.t}
                aria-hidden="true"
                className={`block origin-left ${l.c}`}
                initial={reduce ? false : { opacity: 0, scale: 2.4, rotate: l.r * 4 }}
                animate={parked ? { opacity: 1, scale: 1, rotate: l.r } : undefined}
                transition={{ type: 'spring', stiffness: 520, damping: 18, delay: reduce ? 0 : i * 0.18 }}
              >
                {l.t}
              </motion.span>
            ))}
          </h1>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={parked ? { opacity: 1, y: 0 } : undefined}
            transition={{ delay: reduce ? 0 : 0.6, type: 'spring', stiffness: 260, damping: 20 }}
          >
            <p className="mt-6 max-w-[44ch] text-[17px] leading-relaxed text-ink-muted sm:text-lg">
              Specialty coffee and sealed iced cans served from our rebuilt classic Citroën HY.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a href="#find" className="push push-red">
                Find the Van <ArrowRight size={18} />
              </a>
              <Link to="/catering" className="push push-cream">
                Hire Us for Events
              </Link>
            </div>
            <p className="mt-7 flex flex-wrap gap-x-5 gap-y-1 text-[13.5px] font-semibold text-ink-muted">
              <span>Sat {s.sat_hours.replace(' - ', '–')}</span>
              <span>Sun {s.sun_hours.replace(' - ', '–')}</span>
              <span>{s.permanent_location}</span>
            </p>
          </motion.div>
        </div>

        {/* van stage: bleeds off the right edge, like the drawing */}
        <div className="bleed-right relative order-1 lg:order-2">
          <div className="van-rig relative ml-auto w-full max-w-[900px]" style={{ transform: reduce ? undefined : 'translateX(115%)' }}>
            <div className="van-body relative" style={{ transformOrigin: '60% 92%' }}>
              <img src="/media/van-base.png" alt="" className="block h-auto w-full" width={860} height={780} />
              <img
                src="/media/van-flap.png"
                alt=""
                className="van-flap pointer-events-none absolute inset-0 h-full w-full"
                style={{ transformOrigin: `${HINGE.x} ${HINGE.y}`, opacity: reduce ? 1 : 0 }}
              />
              <span
                className="van-lamp pointer-events-none absolute h-[18%] w-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ ...LAMP, opacity: reduce ? 0.8 : 0, background: 'radial-gradient(circle, rgba(255,196,70,.95) 0%, rgba(235,179,56,.45) 35%, rgba(235,179,56,0) 70%)', mixBlendMode: 'multiply' }}
              />
              {parked &&
                CUPS.map((c, i) => (
                  <span key={i} className="absolute" style={c}>
                    <Steam delay={i * 0.4} />
                  </span>
                ))}
            </div>
          </div>

          <motion.div
            className="absolute left-[4%] top-[6%] z-10 sm:left-[8%]"
            initial={reduce ? false : { scale: 0, rotate: -40 }}
            animate={parked ? { scale: 1, rotate: 0 } : undefined}
            transition={{ type: 'spring', stiffness: 400, damping: 14, delay: reduce ? 0 : 0.9 }}
          >
            <Sticker color="red" rotate={-12} size={104}>
              LEICESTER
              <br />
              BORN
            </Sticker>
          </motion.div>
          <motion.div
            className="absolute bottom-[4%] left-[30%] z-10 hidden sm:block"
            initial={reduce ? false : { scale: 0, rotate: 40 }}
            animate={parked ? { scale: 1, rotate: 0 } : undefined}
            transition={{ type: 'spring', stiffness: 400, damping: 14, delay: reduce ? 0 : 1.1 }}
          >
            <Sticker color="mustard" rotate={9} size={96}>
              HAND
              <br />
              BUILT
            </Sticker>
          </motion.div>
        </div>
      </div>

      {/* corrugated kerb */}
      <div className="corrugated h-4 bg-asphalt" />
    </section>
  )
}
