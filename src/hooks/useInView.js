import { useEffect, useState } from 'react'

/** true while the element is on (or near) screen - used to pause WebGL loops */
export default function useInView(ref, rootMargin = '200px') {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [ref, rootMargin])
  return inView
}
