import { useEffect, useLayoutEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { isMobile } from './perf.js'
import { onReveal } from './loader.js'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Rides from './components/Rides.jsx'
import BookingStory from './components/BookingStory.jsx'
import { Safety, Steps, Faq, AppCta } from './components/Sections.jsx'

gsap.registerPlugin(ScrollTrigger)
// phones: don't recalculate every trigger when the address bar shows/hides (causes jumps)
ScrollTrigger.config({ ignoreMobileResize: true })
const SCRUB = 0.6 // seconds of catch-up on scroll-linked animations - smooths out jerky scrolling

/** 3D tilt + moving glare on every [data-tilt] card (mouse only) */
function useTilt() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const cleanups = []
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' })
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' })
      gsap.set(el, { transformPerspective: 1000 })
      const move = (e) => {
        const r = el.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width
        const y = (e.clientY - r.top) / r.height
        rx((0.5 - y) * 10)
        ry((x - 0.5) * 12)
        el.style.setProperty('--gx', `${x * 100}%`)
        el.style.setProperty('--gy', `${y * 100}%`)
      }
      const enter = () => gsap.to(el, { scale: 1.02, duration: 0.5, ease: 'power3.out' })
      const leave = () => { rx(0); ry(0); gsap.to(el, { scale: 1, duration: 0.6, ease: 'power3.out' }) }
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerenter', enter)
      el.addEventListener('pointerleave', leave)
      cleanups.push(() => {
        el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerenter', enter)
        el.removeEventListener('pointerleave', leave)
      })
    })
    return () => cleanups.forEach((f) => f())
  }, [])
}

export default function App() {
  // Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync
  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false })
    window.lenis = lenis
    lenis.on('scroll', ScrollTrigger.update)
    // no scrolling while the preloader is up
    lenis.stop()
    const offReveal = onReveal(() => lenis.start())
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      offReveal()
      gsap.ticker.remove(tick)
      lenis.destroy()
      window.lenis = undefined
    }
  }, [])

  useTilt()

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let heroIn
    const ctx = gsap.context(() => {
      // hero copy: masked line reveal, held until the preloader slides away
      heroIn = gsap.from('.hero-in', { yPercent: 110, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: 0.35, paused: true, immediateRender: true })

      if (reduce) return

      // hero copy drifts up and fades as you scroll into the page
      gsap.to('.hero-copy', {
        y: -120, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: SCRUB },
      })

      // headings: words rise out of their masks
      gsap.utils.toArray('[data-split]').forEach((el) => {
        gsap.from(el.querySelectorAll('.sw-i'), {
          yPercent: 115, rotate: 7, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.06,
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })

      // paragraphs: un-blur into place
      gsap.utils.toArray('[data-fade]').forEach((el) => {
        // blur filters are expensive on phones - fade and rise only there
        gsap.from(el, {
          opacity: 0, y: 24, ...(isMobile ? {} : { filter: 'blur(10px)' }), duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%' },
        })
      })

      // generic reveals
      gsap.set('[data-reveal]', { y: 48, opacity: 0 })
      ScrollTrigger.batch('[data-reveal]', {
        start: 'top 88%',
        onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: 'auto' }),
      })

      // cards flip up from below, staggered per row
      gsap.set('[data-card]', { y: 90, rotationX: -22, scale: 0.94, opacity: 0, transformPerspective: 1000, transformOrigin: '50% 100%' })
      ScrollTrigger.batch('[data-card]', {
        start: 'top 92%',
        onEnter: (els) => gsap.to(els, {
          y: 0, rotationX: 0, scale: 1, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.1, overwrite: false,
        }),
      })

      // how-it-works progress line fills with scroll
      gsap.fromTo('.steps-fill', { scaleX: 0 }, {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '.steps-section', start: 'top 70%', end: 'bottom 60%', scrub: SCRUB },
      })

      // OTP digits flip in
      gsap.from('.tile .otp span', {
        rotateX: -90, opacity: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.1, delay: 0.4,
        scrollTrigger: { trigger: '.tile .otp', start: 'top 90%' },
      })

      // app CTA scales up out of the page
      gsap.fromTo('.app-cta', { scale: 0.92, borderRadius: 64 }, {
        scale: 1, borderRadius: 36, ease: 'none',
        scrollTrigger: { trigger: '.app-cta', start: 'top bottom', end: 'center center', scrub: SCRUB },
      })
    })
    ScrollTrigger.refresh()
    const offReveal = onReveal(() => heroIn.play())
    return () => { offReveal(); ctx.revert() }
  }, [])

  return (
    <>
      <Header />
      <main>
        <Hero />
        <Marquee />
        <Rides />
        <BookingStory />
        <Safety />
        <Steps />
        <Faq />
        <AppCta />
      </main>
    </>
  )
}
