import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Layout from './components/Layout'
import Home from './pages/Home'
import Catering from './pages/Catering'
import Menu from './pages/Menu'
import Story from './pages/Story'
import Find from './pages/Find'
import { lazy, Suspense } from 'react'
const Admin = lazy(() => import('./admin/Admin'))
const Shop = lazy(() => import('./pages/Shop'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Privacy = lazy(() => import('./pages/Privacy'))
import { usePageMeta } from './lib/meta'
import { CartProvider } from './lib/cart'
import { Wordmark } from './components/Layout'

function NotFound() {
  usePageMeta('Page not found · Espresso St', 'This page doesn’t exist.', '/')
  return (
    <section className="wrap grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <Wordmark className="text-6xl" />
        <h1 className="display mt-6 text-[65px]">Page not found</h1>
        <Link to="/" className="btn btn-dark mt-8">
          Back to the homepage
        </Link>
      </div>
    </section>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="menu" element={<Menu />} />
            <Route path="catering" element={<Catering />} />
            <Route path="shop" element={<Suspense fallback={null}><Shop /></Suspense>} />
            <Route path="checkout" element={<Suspense fallback={null}><Checkout /></Suspense>} />
            <Route path="privacy" element={<Suspense fallback={null}><Privacy /></Suspense>} />
            <Route path="story" element={<Story />} />
            <Route path="find" element={<Find />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </CartProvider>
    </MotionConfig>
  </StrictMode>,
)
