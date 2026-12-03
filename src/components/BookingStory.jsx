import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import StoryScene from '../three/StoryScene.jsx'
import SplitText from './SplitText.jsx'

const STEPS = [
  ['Search', "Type where you're going."],
  ['Pick a car', 'Every fare on screen before you book.'],
  ['Driver on the way', 'Your driver says hello and heads over.'],
  ['Meet and share OTP', 'No OTP, no ride.'],
  ['On the way', 'Family can watch the trip live.'],
  ['Arrived', 'A receipt that explains itself.'],
]
const CUTS = [0.14, 0.3, 0.5, 0.74, 0.92]
const DEST = 'Railway Station'
const stepAt = (p) => CUTS.filter((c) => p >= c).length

function Car({ name, meta, selected }) {
  return (
    <div className={`p-ride ${selected ? 'is-sel' : ''}`}>
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 16h14M6 16l1.5-5h9L18 16M7 16v2M17 16v2" /></svg>
      <span><strong>{name}</strong><small>{meta}</small></span>
      <b>₹[000]</b>
    </div>
  )
}

function Phone({ step, typedRef, tripRef, assigned }) {
  const s = (i) => `p-screen ${step === i ? 'is-on' : step > i ? 'is-past' : ''}`
  return (
    <div className="phone" aria-hidden="true">
      <div className="phone-notch" />
      <div className="phone-map">
        <svg width="100%" height="100%" viewBox="0 0 280 300" preserveAspectRatio="xMidYMid slice">
          <rect width="280" height="300" fill="#EEF0EC" />
          <g stroke="#FFFFFF" strokeWidth="12" fill="none"><path d="M-10 80H300M-10 200H300M70-10V320M200-10V320" /></g>
          <path className="p-route" d="M70 260V200H200V60" fill="none" stroke="#111827" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="70" cy="260" r="8" fill="#fff" stroke="#111827" strokeWidth="4" />
          <circle cx="200" cy="60" r="9" fill="#15803D" />
        </svg>
      </div>

      <div className={s(0)}>
        <span className="p-label">Where to?</span>
        <div className="p-input"><span className="dot dot-green" /><span ref={typedRef} className="p-typed" /><span className="caret" /></div>
        <ul className="p-list">
          <li><span>Railway Station</span><small>Suggested</small></li>
          <li><span>Bus Stand</span><small>Recent</small></li>
          <li><span>Airport</span><small>Recent</small></li>
        </ul>
      </div>

      <div className={s(1)}>
        <span className="p-label">Choose a ride</span>
        <Car name="Hatchback" meta="4 seats · 2 min" />
        <Car name="Sedan" meta="4 seats · 3 min" selected />
        <Car name="SUV" meta="6 seats · 5 min" />
        <span className="p-btn">Book Sedan</span>
      </div>

      <div className={s(2)}>
        {!assigned ? (
          <div className="p-finding">
            <span className="radar"><span /><span /><span /></span>
            <strong>Finding your driver…</strong>
          </div>
        ) : (
          <div className="p-assigned">
            <span className="p-eta">ARRIVING IN 3 MIN</span>
            <div className="p-driver">
              <span className="avatar">D</span>
              <span><strong>Your driver</strong><small>TN 37 · Dzire · Verified</small></span>
            </div>
            <div className="p-msg"><strong>Hello!</strong> I'm on my way. See you in 3 min.</div>
            <div className="p-actions"><span>Call</span><span>Message</span><span>Share trip</span></div>
          </div>
        )}
      </div>

      <div className={s(3)}>
        <span className="p-eta green">YOUR DRIVER IS HERE</span>
        <span className="p-label">Share this code with your driver</span>
        <div className="p-otp">{'4821'.split('').map((d, i) => <span key={i}>{d}</span>)}</div>
        <span className="p-note">The ride starts only after the OTP matches.</span>
      </div>

      <div className={s(4)}>
        <span className="p-label">On the way to {DEST}</span>
        <div className="p-bar"><span ref={tripRef} /></div>
        <span className="live-chip"><span />Trip shared with family</span>
        <div className="p-sos"><span>SOS</span>Help is one tap away</div>
      </div>

      <div className={s(5)}>
        <span className="p-eta green">YOU'VE ARRIVED</span>
        <div className="p-receipt">
          <span><span>Distance · [0.0] km</span><span>₹[00]</span></span>
          <span><span>Time · [00] min</span><span>₹[00]</span></span>
          <span><span>Waiting · first 10 min free</span><span>₹[0]</span></span>
          <span className="total"><span>Total</span><span>₹[000]</span></span>
        </div>
        <span className="p-note">Pay the driver by cash or UPI.</span>
        <div className="p-stars">{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ '--i': i }}>★</span>)}</div>
      </div>
    </div>
  )
}

export default function BookingStory() {
  const section = useRef()
  const progress = useRef(0)
  const typedRef = useRef()
  const tripRef = useRef()
  const [step, setStep] = useState(0)
  const [assigned, setAssigned] = useState(false)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: '+=500%',
        pin: true,
        anticipatePin: 1,
        scrub: 0.6,
        onUpdate: (self) => {
          const p = self.progress
          progress.current = p
          setStep(stepAt(p))
          setAssigned(p > 0.38)
          // typing effect for the destination
          const n = Math.round(gsap.utils.clamp(0, 1, (p - 0.02) / 0.1) * DEST.length)
          if (typedRef.current) typedRef.current.textContent = DEST.slice(0, n)
          if (tripRef.current) tripRef.current.style.transform = `scaleX(${gsap.utils.clamp(0, 1, (p - 0.74) / 0.18)})`
          section.current.style.setProperty('--p', p.toFixed(4))
        },
      })
    }, section)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={section} className="story" aria-label="How a ride works, from booking to drop-off">
      <StoryScene progress={progress} />
      <div className="story-progress" aria-hidden="true"><span /></div>
      <div className="container story-ui">
        <div className="story-copy">
          <span className="eyebrow eyebrow-dark">Sneak peek · scroll</span>
          <SplitText className="h2">A sneak peek at your ride.</SplitText>
          <ol className="story-steps">
            {STEPS.map(([t, d], i) => (
              <li key={t} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>
                <span className="ss-num">{i < step ? '✓' : `0${i + 1}`}</span>
                <span className="ss-text"><strong>{t}</strong><span>{d}</span></span>
              </li>
            ))}
          </ol>
        </div>
        <Phone step={step} typedRef={typedRef} tripRef={tripRef} assigned={assigned} />
      </div>
    </section>
  )
}
