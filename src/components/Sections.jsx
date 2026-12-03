import { useState } from 'react'
import CityScene from '../three/CityScene.jsx'
import { Shield } from './ui.jsx'
import SplitText from './SplitText.jsx'

export function Safety() {
  return (
    <section id="safety" className="section container">
      <SplitText className="h2">Safety, built in from day one.</SplitText>
      <div className="bento">
        <div className="tile tile-dark tile-wide" data-card data-tilt>
          <div className="tile-copy">
            <span className="live-chip"><span />LIVE</span>
            <h3>Share your trip in one tap</h3>
            <p data-fade>Family get a link and watch the car until you're dropped. No app needed on their side.</p>
          </div>
          <div className="tile-map"><CityScene /></div>
        </div>
        <div className="tile tile-cream" data-card data-tilt>
          <span className="otp">{['4', '8', '2', '1'].map((d, i) => <span key={i} style={{ '--i': i }}>{d}</span>)}</span>
          <h3>Starts with your code</h3>
          <p>No OTP, no ride. You always know you're in the right car.</p>
        </div>
        <div className="tile" data-card data-tilt>
          <Shield />
          <h3>Checked drivers</h3>
          <p>Licence, RC, insurance and ID verified before the first ride.</p>
        </div>
        <div className="tile tile-red" data-card data-tilt>
          <span className="sos">SOS</span>
          <h3>Help, one tap away</h3>
          <p>The SOS button sends your trip and location to our team.</p>
        </div>
        <div className="tile tile-receipt" data-card data-tilt>
          <h3>A receipt that explains itself</h3>
          <span><span>Distance · [0.0] km</span><span>₹[00]</span></span>
          <span><span>Time · [00] min</span><span>₹[00]</span></span>
          <span><span>Waiting · first 10 min free</span><span>₹[0]</span></span>
        </div>
      </div>
    </section>
  )
}

const STEPS = [
  ['Search where to', 'Type a place or move the pin.'],
  ['Pick a car and fare', 'Every price is on screen before you tap Book.'],
  ['Watch it arrive', 'Follow your driver live, then share your OTP.'],
  ['Ride and pay', 'Pay the driver by cash or UPI. Your receipt is in the app and by SMS.'],
]

export function Steps() {
  return (
    <section className="section container steps-section">
      <SplitText className="h2">Booking will take under a minute.</SplitText>
      <div className="steps-track" aria-hidden="true"><span className="steps-fill" /></div>
      <ol className="steps">
        {STEPS.map(([t, d], i) => (
          <li key={t} data-card data-tilt className={i === 3 ? 'is-last' : ''}>
            <span className="step-num">0{i + 1}</span>
            <span className="step-title">{t}</span>
            <span className="step-text">{d}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

const FAQS = [
  ['When is Cabzi launching?', "Very soon. We're finishing driver onboarding and testing. Join the waitlist and you'll hear the moment we go live."],
  ['What do I get for joining the waitlist?', 'Early access on launch day and launch-day ride offers. We only message you about the launch.'],
  ['How will fares work?', 'A base fare, plus the distance on the road you actually drove and the real time of your ride. Night and busy-hour prices are shown before you book.'],
  ['I have a car. Can I drive with Cabzi?', 'Yes. Tap Register interest below and we will walk you through verification before launch, so you can start earning on day one.'],
]

export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="section container faq">
      <SplitText className="h2 center">Questions before launch</SplitText>
      <div className="faq-list">
        {FAQS.map(([q, a], i) => (
          <div key={q} className={`faq-item ${open === i ? 'is-open' : ''}`} data-reveal>
            <button aria-expanded={open === i} aria-controls={`faq-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{q}</span>
              <span className="faq-icon" aria-hidden="true" />
            </button>
            <div className="faq-body" id={`faq-${i}`} role="region">
              <div><p>{a}</p></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export function AppCta() {
  return (
    <>
      <section id="app" className="section container">
        <div className="app-cta" data-reveal>
          <div className="app-copy">
            <SplitText>The app is on its way.</SplitText>
            <p data-fade>Ride alerts, saved places and your ride history. Landing on Google Play on launch day. Same phone number as the website, no passwords.</p>
            <a href="[PLAY STORE LINK]" className="play-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3.5v17l9-8.5z" fill="#15803D" /><path d="M4 3.5l12.5 7L13 12z" fill="#22C55E" /><path d="M4 20.5l12.5-7L13 12z" fill="#B45700" /><path d="M16.5 10.5l3 1.7c.7.4.7 1.2 0 1.6l-3 1.7L13 12z" fill="#E8892A" /></svg>
              <span><small>COMING SOON TO</small><strong>Google Play</strong></span>
            </a>
          </div>
          <div className="qr">
            <div>[QR CODE - LIVE AT LAUNCH]</div>
            <span>Available at launch</span>
          </div>
        </div>
      </section>

      <section id="drive" className="container drive-wrap">
        <div className="drive" data-reveal>
          <span>
            <strong>Have a car? Drive with Cabzi from day one.</strong>
            <span>Register now and be ready to earn the day we launch.</span>
          </span>
          <a href="[DRIVER APP LINK]" className="btn btn-pill">Register interest</a>
        </div>
      </section>

      <footer className="container footer">
        <span>© 2026 Cabzi</span>
        <nav aria-label="Footer">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="mailto:[SUPPORT EMAIL]">Contact</a>
        </nav>
      </footer>
    </>
  )
}
