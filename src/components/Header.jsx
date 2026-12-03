import { useEffect, useState } from 'react'
import { Logo, scrollToHash } from './ui.jsx'

const LINKS = [
  ['#rides', 'Rides'],
  ['#safety', 'Safety'],
  ['#faq', 'Help'],
  ['#drive', 'Drive'],
  ['#app', 'Get the app'],
]

export default function Header() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > window.innerHeight * 0.75)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (e, href) => { setOpen(false); scrollToHash(e, href) }

  return (
    <header className={`site-header ${solid ? 'is-solid' : ''} ${open ? 'is-open' : ''}`}>
      <div className="container header-row">
        <a href="#top" className="brand" onClick={(e) => go(e, '#top')}>
          <Logo />
          <span>cabzi</span>
        </a>
        <button className="menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span /><span />
        </button>
        <nav aria-label="Main" className="main-nav">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} onClick={(e) => go(e, href)}>{label}</a>
          ))}
          <a href="#book" className="btn btn-pill" onClick={(e) => go(e, '#book')}>Join waitlist</a>
        </nav>
      </div>
    </header>
  )
}
