import { useState } from 'react'
import Room from '../components/Room'
import exhibits from '../data/environment.json'
import { rooms } from '../data/rooms'

const choices = [
  { title: 'Plant a shaded corridor', result: 'Trees shade pedestrians and can cool the air through evaporation. Choose species suited to local water availability and allow time for canopies to mature.' },
  { title: 'Add a rain garden', result: 'A planted basin can slow runoff and make room for water to soak into the ground. Soil, drainage, and upkeep determine where it works.' },
  { title: 'Upgrade roofs', result: 'Reflective materials reduce the solar energy absorbed by a roof. Impact depends on the climate, building and surrounding design.' },
]

function Sustainability() {
  const [choice, setChoice] = useState(0)
  return (
    <section className="section wrap" aria-labelledby="city-lab">
      <div className="activity">
        <p className="eyebrow">City lab</p>
        <h2 id="city-lab">How would you cool a city block?</h2>
        <div className="choice-group" role="group" aria-label="Urban design option">
          {choices.map(({ title }, index) => <button key={title} type="button" aria-pressed={choice === index} onClick={() => setChoice(index)}>{title}</button>)}
        </div>
        <p className="activity-result" aria-live="polite">{choices[choice].result}</p>
      </div>
    </section>
  )
}

export default function Environment() {
  return <Room index={2} room={rooms[2]} items={exhibits}><Sustainability /></Room>
}
