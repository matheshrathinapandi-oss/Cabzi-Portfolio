import { useState } from 'react'
import HeroScene from '../three/HeroScene.jsx'
import { Check } from './ui.jsx'

const PROMISES = ['Fare shown before you book', 'OTP-protected rides', 'Live trip sharing', 'First 10 min of waiting free']

export default function Hero() {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [sent, setSent] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    // [CONNECT WAITLIST API] - send { name, contact } to your waitlist here
    setSent(true)
  }

  return (
    <>
      <section id="top" className="hero">
        <HeroScene />
        <div className="hero-shade" aria-hidden="true" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="eyebrow hero-in"><span className="live-dot" />Coming soon</span>
            <h1 className="hero-title">
              <span className="line"><span className="hero-in">Your ride,</span></span>
              <span className="line"><span className="hero-in">coming <span className="pulse" aria-hidden="true"><span /></span> soon.</span></span>
            </h1>
            <p className="hero-sub hero-in">Fares before you book, drivers you can watch arrive, and safety built in. We're adding the final touches. Join the waitlist to ride first.</p>

            <form id="book" className="book-card hero-in" onSubmit={submit}>
              <label className="field">
                <span className="dot dot-ring" aria-hidden="true" />
                <span className="field-body">
                  <span className="field-label">Your name</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="What should we call you?" />
                </span>
              </label>
              <label className="field">
                <span className="dot dot-green" aria-hidden="true" />
                <span className="field-body">
                  <span className="field-label">Phone or email</span>
                  <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="So we can tell you at launch" required />
                </span>
              </label>
              <button type="submit" className="btn btn-accent btn-block" disabled={sent}>{sent ? "You're on the list ✓" : 'Join the waitlist'}</button>
              <span className="book-note" role="status">
                {sent ? `Thanks${name ? `, ${name}` : ''}! We'll let you know the day Cabzi goes live.` : 'Early riders get launch-day offers. No spam, ever.'}
              </span>
            </form>
          </div>
        </div>
        <div className="scroll-cue" aria-hidden="true"><span /></div>
      </section>

      <div className="promise-strip container" data-reveal>
        {PROMISES.map((p) => (
          <span key={p}><Check />{p}</span>
        ))}
      </div>
    </>
  )
}
