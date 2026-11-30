import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { CANS, type Can } from '../lib/data'
import { gbp } from '../lib/utils'
import { Eyebrow } from './Brand'

const SHAKE = { rotate: [0, -9, 8, -7, 6, -3, 0], y: [0, -4, 0, -3, 0, -1, 0], transition: { duration: 0.6 } }

function IllustratedCan({ layers }: { layers: string[] }) {
  const h = [0.3, 0.3, 0.26]
  let y = 300
  return (
    <svg viewBox="0 0 140 320" className="h-full w-auto" aria-hidden="true">
      <defs>
        <clipPath id="cc">
          <rect x="16" y="22" width="108" height="286" rx="14" />
        </clipPath>
        <linearGradient id="cg" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".45" />
          <stop offset=".2" stopColor="#fff" stopOpacity=".05" />
          <stop offset="1" stopColor="#fff" stopOpacity=".2" />
        </linearGradient>
      </defs>
      <g clipPath="url(#cc)">
        <rect x="16" y="22" width="108" height="286" fill="#fff" opacity=".12" />
        {layers.map((c, i) => {
          const hh = h[i] * 280
          y -= hh
          return <rect key={i} x="16" y={y} width="108" height={hh + 2} fill={c} />
        })}
        {[30, 66, 96].map((x, i) => (
          <rect key={i} x={x} y={y - 4 + i * 6} width="22" height="20" rx="4" fill="#fff" opacity=".45" transform={`rotate(${i * 9 - 8} ${x + 11} ${y + 8})`} />
        ))}
        <rect x="16" y="22" width="108" height="286" fill="url(#cg)" />
        {[[34, 90], [104, 140], [48, 210], [96, 250], [70, 170], [30, 270]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={2 + (i % 3)} fill="#fff" opacity=".6" />
        ))}
      </g>
      <rect x="12" y="14" width="116" height="14" rx="6" fill="#d7dde6" />
      <rect x="12" y="302" width="116" height="10" rx="5" fill="#c3cad4" />
      <text x="0" y="0" transform="translate(84 92) rotate(90)" fontFamily="Bebas Neue, Impact" fontSize="38" fill="#111" letterSpacing="1">
        ESPRESSO
      </text>
      <text x="0" y="0" transform="translate(84 236) rotate(90)" fontFamily="Permanent Marker, cursive" fontSize="28" fill="#D91A2A">
        ST
      </text>
    </svg>
  )
}

function CanCard({ c, i }: { c: Can; i: number }) {
  const tilt = i % 2 ? 2.5 : -2.5
  return (
    <motion.article
      className="relative w-[min(78vw,330px)] shrink-0 snap-center"
      initial={{ opacity: 0, rotate: tilt * 5, y: 60, scale: 0.9 }}
      whileInView={{ opacity: 1, rotate: tilt, y: 0, scale: 1 }}
      viewport={{ amount: 0.4 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      <motion.div
        className="polaroid relative cursor-grab"
        whileHover={SHAKE}
        whileTap={SHAKE}
        style={{ paddingBottom: 18 }}
      >
        <div className="relative grid h-[min(46vh,380px)] place-items-center overflow-hidden" style={{ background: `radial-gradient(circle at 50% 60%, ${c.tint}55, ${c.tint}10 70%), #f3ede4` }}>
          {c.photo ? (
            <img src={c.photo} alt={c.name} loading="lazy" className="h-[min(42vh,350px)] w-auto rounded-md object-contain drop-shadow-[0_14px_18px_rgba(0,0,0,.35)]" />
          ) : (
            <div className="h-[86%] py-2">
              <IllustratedCan layers={c.layers ?? []} />
            </div>
          )}
          {!c.photo && <span className="absolute bottom-2 right-2 rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">Photo coming soon</span>}
        </div>
        <div className="px-1 pt-4">
          <h3 className="h-display text-[30px] text-asphalt">{c.name}</h3>
          <p className="mt-1 text-[14px] leading-snug text-ink-muted">{c.description}</p>
        </div>
        <span className="price-sticker absolute -right-4 -top-4 h-[74px] w-[74px] rotate-12 text-[26px]">{gbp(c.price)}</span>
        {c.tag && (
          <span className="script absolute -left-3 top-6 -rotate-6 rounded-sm bg-mustard px-3 py-1 text-[24px] text-asphalt shadow-push-sm">
            {c.tag}
          </span>
        )}
      </motion.div>
    </motion.article>
  )
}

export default function CanShowcase() {
  const reduce = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [dist, setDist] = useState(0)
  const [pinned, setPinned] = useState(false)

  useLayoutEffect(() => {
    const m = () => {
      setPinned(window.matchMedia('(min-width: 900px)').matches && !reduce)
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth + 40))
    }
    m()
    addEventListener('resize', m)
    return () => removeEventListener('resize', m)
  }, [reduce])

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.35 })
  const x = useTransform(p, [0, 1], [0, -dist])
  const bar = useTransform(p, [0, 1], ['0%', '100%'])

  return (
    <section
      ref={section}
      id="cans"
      className="relative bg-asphalt text-cream"
      style={pinned ? { height: `calc(100vh + ${dist}px)` } : undefined}
      aria-labelledby="cans-title"
    >
      <div className={pinned ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden pt-16' : 'py-20'}>
        <div className="halftone pointer-events-none absolute inset-0 text-white/[.05]" />
        <div className="wrap relative mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow className="text-mustard">Sealed fresh at the hatch</Eyebrow>
            <h2 id="cans-title" className="h-display text-[clamp(52px,7vw,96px)]">
              The can line-up
            </h2>
          </div>
          <div className="max-w-sm">
            <p className="text-cream/70">Layered over ice in clear cans. Hover or tap a can to give it a shake.</p>
            <Link to="/menu" className="push push-cream push-sm mt-4">
              Full menu →
            </Link>
          </div>
        </div>
        <div className={pinned ? '' : 'snap-x snap-mandatory overflow-x-auto pb-6 [scrollbar-width:none]'}>
          <motion.div
            ref={track}
            className="flex w-max gap-10 py-6"
            style={{ x: pinned ? x : 0, paddingLeft: 'max(24px, calc((100vw - 1240px) / 2 + 32px))', paddingRight: 48 }}
          >
            {CANS.map((c, i) => (
              <CanCard key={c.name} c={c} i={i} />
            ))}
          </motion.div>
        </div>
        {pinned && (
          <div className="wrap mt-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full rounded-full bg-red" style={{ width: bar }} />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
