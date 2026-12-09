import { AnimatePresence } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import SmoothScroll from '@/components/layout/SmoothScroll'
import Navbar from '@/components/layout/Navbar'
import CustomCursor from '@/components/layout/CustomCursor'
import Footer from '@/components/layout/Footer'
import Home from '@/pages/Home'
import ProjectDetail from '@/pages/ProjectDetail'
import { ThemeProvider } from '@/hooks/useTheme'

export default function App() {
  const location = useLocation()

  return (
    <ThemeProvider>
      <SmoothScroll>
        <div className="grain relative">
          <CustomCursor />
          <Navbar />
          <main id="main">
            <AnimatePresence mode="wait">
              <Routes location={location} key={location.pathname.startsWith('/projects') ? location.pathname : '/'}>
                <Route path="/" element={<Home />} />
                <Route path="/projects/:slug" element={<ProjectDetail />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </AnimatePresence>
          </main>
          <Footer />
        </div>
      </SmoothScroll>
    </ThemeProvider>
  )
}
