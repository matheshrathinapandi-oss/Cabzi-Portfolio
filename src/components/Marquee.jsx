const ITEMS = ['Coming soon', 'Fare before you book', 'OTP-protected rides', 'Live trip sharing', 'Checked drivers', 'Launching soon', 'Cash or UPI']

/** Endless text ticker; App.jsx skews it with scroll velocity */
export default function Marquee() {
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
    <div className="marquee" data-marquee>
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
