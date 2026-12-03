import { useState } from 'react'
import Showroom from '../three/Showroom.jsx'
import { scrollToHash } from './ui.jsx'
import SplitText from './SplitText.jsx'

const RIDES = [
  { id: 'hatchback', name: 'Hatchback', seats: 4, eta: '2 min', text: 'Quick city hops for up to 4. The lightest fare.' },
  { id: 'sedan', name: 'Sedan', seats: 4, eta: '3 min', text: 'More boot space for station and airport runs.', badge: 'Launch pick' },
  { id: 'suv', name: 'SUV', seats: 6, eta: '5 min', text: 'Family trips and groups of up to 6.' },
]

const PAINTS = [
  ['#B45700', 'Cabzi amber'],
  ['#111827', 'Midnight'],
  ['#E9E6DF', 'Pearl white'],
  ['#8E979F', 'Silver'],
  ['#15803D', 'Forest'],
]

export default function Rides() {
  const [active, setActive] = useState('sedan')
  const [paint, setPaint] = useState(PAINTS[0][0])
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
          <Showroom active={active} color={paint} />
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
          </div>

          <div className="paints">
            <span className="paints-label">Paint · {PAINTS.find((p) => p[0] === paint)[1]}</span>
            <div className="swatches">
              {PAINTS.map(([hex, label]) => (
                <button key={hex} className={`swatch ${paint === hex ? 'is-active' : ''}`} style={{ '--c': hex }} aria-label={label} aria-pressed={paint === hex} onClick={() => setPaint(hex)} />
              ))}
            </div>
          </div>

          <a href="#book" className="btn btn-accent btn-block" onClick={(e) => scrollToHash(e, '#book')}>Notify me for {ride.name}</a>
        </div>
      </div>
    </section>
  )
}
