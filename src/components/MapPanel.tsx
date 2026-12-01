import { useState } from 'react'
import { MAPS_URL } from '../lib/data'
import { cn } from '../lib/utils'

/** Stylised street map with the address; the real Google map only loads when asked for. */
export default function MapPanel({ className }: { className?: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className={cn('relative aspect-[4/3] self-start overflow-hidden rounded-md border border-steel-line bg-steel', className)}>
      {show ? (
        <iframe
          title="Map of Victoria Park Road, Leicester"
          src="https://www.google.com/maps?q=Victoria+Park+Road,+Leicester&z=15&output=embed"
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <>
          {/* a stylised street grid, so it reads as "map" before anything loads from Google */}
          <svg className="absolute inset-0 h-full w-full text-white" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="400" height="300" fill="#E4E7EA" />
            <path d="M250 0 C 230 90, 270 170, 240 300" stroke="#C9D3B4" strokeWidth="70" fill="none" opacity=".7" />
            <g stroke="currentColor" strokeLinecap="round" fill="none">
              <path d="M-10 175 L 410 120" strokeWidth="14" />
              <path d="M70 -10 L 150 310" strokeWidth="9" />
              <path d="M330 -10 L 300 310" strokeWidth="9" />
              <path d="M-10 60 L 410 40" strokeWidth="6" />
              <path d="M-10 260 L 410 240" strokeWidth="6" />
              <path d="M200 -10 L 190 310" strokeWidth="5" />
            </g>
          </svg>
          <div className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-full" aria-hidden="true">
            <div className="grid h-11 w-11 place-items-center rounded-full rounded-br-none bg-red shadow-lg [transform:rotate(45deg)]">
              <span className="h-3.5 w-3.5 rounded-full bg-white" />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center gap-3 bg-gradient-to-t from-white via-white/90 to-transparent p-5 pt-12">
            <p className="w-full text-[15px] font-semibold">Victoria Park Road, Leicester</p>
            <button onClick={() => setShow(true)} className="btn btn-line h-10 bg-white px-4 text-[15px]">
              Show map
            </button>
            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="btn btn-dark h-10 px-4 text-[15px]">
              Open in Google Maps
            </a>
          </div>
        </>
      )}
    </div>
  )
}

