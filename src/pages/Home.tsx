import Manifesto from '@/sections/Manifesto'
import Hero from '@/sections/Hero'
import BentoIdentity from '@/sections/BentoIdentity'
import SelectedWorks from '@/sections/SelectedWorks'
import Lab from '@/sections/Lab'
import Contact from '@/sections/Contact'
import PageTransition from '@/components/motion/PageTransition'

export default function Home({ ready }: { ready: boolean }) {
  return (
    <PageTransition>
      <Hero ready={ready} />
      <Manifesto />
      <BentoIdentity />
      <SelectedWorks />
      <Lab />
      <Contact />
    </PageTransition>
  )
}
