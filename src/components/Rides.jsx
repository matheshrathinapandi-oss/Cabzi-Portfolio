import { useState } from 'react'
import Showroom from '../three/Showroom.jsx'
import { Check, scrollToHash } from './ui.jsx'
import SplitText from './SplitText.jsx'

const CAR_COLOR = '#B45700'

const RIDES = [
  {
    id: 'hatchback', name: 'Hatchback', text: 'Quick city hops for up to 4. The lightest fare.',
    perks: ['Up to 4 riders', '1 small bag', 'AC available', 'Best for short city trips'],
  },
  {
    id: 'sedan', name: 'Sedan', badge: 'Launch pick', text: 'More boot space for station and airport runs.',
    perks: ['Up to 4 riders', '2 large bags', 'AC available', 'Best for station and airport runs'],
  },
  {
    id: 'suv', name: 'SUV', text: 'Family trips and groups of up to 6.',
    perks: ['Up to 6 riders', '3 large bags', 'AC available', 'Best for families and groups'],
  },
]

export default function Rides() {
  const [active, setActive] = useState('sedan')
  const ride = RIDES.find((r) => r.id === active)

  return (
    <section id="rides" className="rides">
      <div className="container">
        <div className="section-head">
          <SplitText>A car for every trip. Soon.</SplitText>
          <p data-fade>Hatchback, sedan and SUV all launch together. Take a look around while we get them on the road.</p>
        </div>
      </div>

      <div className="showroom container" data-reveal>
        <div className="showroom-stage">
          <Showroom active={active} color={CAR_COLOR} />
          <span className="drag-hint">Drag to look around</span>
        </div>

        <div className="showroom-panel">
          <div className="tabs" role="group" aria-label="Ride type">
            {RIDES.map((r) => (
              <button key={r.id} className={`tab ${active === r.id ? 'is-active' : ''}`} aria-pressed={active === r.id} onClick={() => setActive(r.id)}>
                {r.name}
              </button>
            ))}
          </div>

          <div className="ride-info" key={ride.id}>
            <div className="ride-title">
              <h3>{ride.name}</h3>
              {ride.badge && <span className="badge">{ride.badge}</span>}
            </div>
            <p>{ride.text}</p>
            <ul className="ride-perks">
              {ride.perks.map((p, i) => (
                <li key={p} style={{ '--i': i }}><Check />{p}</li>
              ))}
            </ul>
          </div>

          <a href="#book" className="btn btn-accent btn-block" onClick={(e) => scrollToHash(e, '#book')}>Notify me for {ride.name}</a>
        </div>
      </div>
    </section>
  )
}
