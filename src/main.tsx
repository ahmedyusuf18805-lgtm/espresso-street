import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Layout from './components/Layout'
import Home from './pages/Home'
import Catering from './pages/Catering'
import Menu from './pages/Menu'
import { Wordmark } from './components/Layout'

function ComingSoon({ title }: { title: string }) {
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <h1 className="display text-[81px]">{title}</h1>
        <p className="mx-auto mt-3 max-w-md text-espresso-soft">This page is being built in the next stage.</p>
        <Link to="/" className="btn btn-red mt-8">
          Back to the homepage
        </Link>
      </div>
    </section>
  )
}

function NotFound() {
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <Wordmark className="text-6xl" />
        <h1 className="display mt-6 text-[65px]">Page not found</h1>
        <Link to="/" className="btn btn-red mt-8">
          Back to the homepage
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
            <Route path="menu" element={<Menu />} />
            <Route path="catering" element={<Catering />} />
            <Route path="shop" element={<ComingSoon title="The Shop" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
)
