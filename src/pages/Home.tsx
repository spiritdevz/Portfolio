import Hero from '@/sections/Hero'
import BentoIdentity from '@/sections/BentoIdentity'
import SelectedWorks from '@/sections/SelectedWorks'
import Lab from '@/sections/Lab'
import Contact from '@/sections/Contact'
import PageTransition from '@/components/motion/PageTransition'

export default function Home() {
  return (
    <PageTransition>
      <Hero />
      <BentoIdentity />
      <SelectedWorks />
      <Lab />
      <Contact />
    </PageTransition>
  )
}
