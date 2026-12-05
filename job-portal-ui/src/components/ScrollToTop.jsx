import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { animate } from 'motion'
import { springs, prefersReducedMotion } from '../lib/motion'

const ScrollToTop = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    if (prefersReducedMotion()) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      return
    }
    animate(document.documentElement, { scrollTop: 0 }, springs.page)
    animate(document.body, { scrollTop: 0 }, springs.page)
  }, [pathname])

  return null
}

export default ScrollToTop