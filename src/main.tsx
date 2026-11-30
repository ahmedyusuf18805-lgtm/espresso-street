import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Layout from './components/Layout'
import Home from './pages/Home'
import { Logo } from './components/Brand'

function ComingSoon({ title }: { title: string }) {
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <p className="script -rotate-2 text-[32px] text-red">Stage 2</p>
        <h1 className="h-display text-[clamp(60px,9vw,120px)]">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-ink-muted">This page is being built next.</p>
        <Link to="/" className="push push-red mt-8">
          Back to the van
        </Link>
      </div>
    </section>
  )
}

function NotFound() {
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <Logo className="text-6xl" />
        <h1 className="h-display mt-6 text-[clamp(52px,8vw,100px)]">Wrong turn</h1>
        <Link to="/" className="push push-red mt-8">
          Back to the van
        </Link>
      </div>
    </section>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="menu" element={<ComingSoon title="The Menu" />} />
            <Route path="catering" element={<ComingSoon title="Event Catering" />} />
            <Route path="shop" element={<ComingSoon title="The Shop" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
