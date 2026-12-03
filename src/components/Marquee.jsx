import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const ITEMS = ['Coming soon', 'Fare before you book', 'OTP-protected rides', 'Live trip sharing', 'Checked drivers', 'Launching soon', 'Cash or UPI']

const LOOP_SECONDS = 38 // time for one full loop at rest

/**
 * Endless text ticker, driven by one GSAP ticker loop:
 * - scrolling speeds it up and it follows your scroll direction
 * - the text leans with the scroll speed, then eases back upright
 * - hovering glides it to a crawl instead of stopping it dead
 */
export default function Marquee() {
  const wrap = useRef()
  const track = useRef()

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rows = track.current.children
    const setX = gsap.quickSetter(track.current, 'xPercent')
    const setSkew = gsap.quickSetter(rows, 'skewX', 'deg')
    const base = 50 / LOOP_SECONDS // % of the track per second (track holds 2 copies)
    const s = { x: 0, dir: -1, kick: 0, boost: 0, skew: 0, hover: 1 }

    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        if (reduce) return
        s.dir = self.direction === 1 ? -1 : 1
        s.kick = Math.min(Math.abs(self.getVelocity()) / 400, 6)
      },
    })

    const tick = (_, deltaMs) => {
      const dt = Math.min(deltaMs, 50) / 1000
      s.kick *= Math.exp(-dt * 3) // scroll impulse fades out
      s.boost += (s.kick - s.boost) * Math.min(1, dt * 6) // eased speed boost
      s.x += s.dir * base * (1 + s.boost) * s.hover * dt
      if (s.x <= -50) s.x += 50
      else if (s.x > 0) s.x -= 50
      setX(s.x)
      const lean = gsap.utils.clamp(-10, 10, s.dir * s.boost * 2)
      s.skew += (lean - s.skew) * Math.min(1, dt * 8)
      setSkew(s.skew)
    }
    gsap.ticker.add(tick)

    const el = wrap.current
    const slow = () => gsap.to(s, { hover: 0.15, duration: 0.8, ease: 'power3.out', overwrite: true })
    const resume = () => gsap.to(s, { hover: 1, duration: 1, ease: 'power2.inOut', overwrite: true })
    el.addEventListener('pointerenter', slow)
    el.addEventListener('pointerleave', resume)

    return () => {
      gsap.ticker.remove(tick)
      st.kill()
      gsap.killTweensOf(s)
      el.removeEventListener('pointerenter', slow)
      el.removeEventListener('pointerleave', resume)
    }
  }, [])

  const row = (hidden) => (
    <div className="marquee-row" aria-hidden={hidden || undefined}>
      {ITEMS.map((t, i) => (
        <span key={t} className={i % 2 ? 'mq-outline' : ''}>
          {t}<i aria-hidden="true" />
        </span>
      ))}
    </div>
  )
  return (
    <div ref={wrap} className="marquee" data-marquee>
      <div ref={track} className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
