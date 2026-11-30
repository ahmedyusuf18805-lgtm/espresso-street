import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import Layout from './components/Layout'
import Home from './pages/Home'
import Catering from './pages/Catering'
import Menu from './pages/Menu'
import Shop from './pages/Shop'
import Checkout from './pages/Checkout'
import Story from './pages/Story'
import { lazy, Suspense } from 'react'
const Admin = lazy(() => import('./admin/Admin'))
import { CartProvider } from './lib/cart'
import { Wordmark } from './components/Layout'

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
      <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="menu" element={<Menu />} />
            <Route path="catering" element={<Catering />} />
            <Route path="shop" element={<Shop />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="story" element={<Story />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </CartProvider>
    </MotionConfig>
  </StrictMode>,
)
