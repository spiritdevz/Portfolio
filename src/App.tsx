import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import SmoothScroll from '@/components/layout/SmoothScroll'
import Preloader from '@/components/layout/Preloader'
import Navbar from '@/components/layout/Navbar'
import CustomCursor from '@/components/layout/CustomCursor'
import Footer from '@/components/layout/Footer'
import Home from '@/pages/Home'
import ProjectDetail from '@/pages/ProjectDetail'

export default function App() {
  const [ready, setReady] = useState(false)
  const location = useLocation()

  return (
    <SmoothScroll>
      <div className="grain relative">
        <Preloader onDone={() => setReady(true)} />
        <CustomCursor />
        <Navbar />
        <main id="main">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname.startsWith('/projects') ? location.pathname : '/'}>
              <Route path="/" element={<Home ready={ready} />} />
              <Route path="/projects/:slug" element={<ProjectDetail />} />
              <Route path="*" element={<Home ready={ready} />} />
            </Routes>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
    </SmoothScroll>
  )
}
