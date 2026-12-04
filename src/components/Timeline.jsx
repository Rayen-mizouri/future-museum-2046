import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

export default function Timeline({ milestones, initial = 0 }) {
  const [selected, setSelected] = useState(initial)
  const item = milestones[selected]
  return (
    <div className="timeline">
      <div className="timeline-years" role="group" aria-label="Select a milestone">
        {milestones.map(({ year }, i) => (
          <button key={year} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)}>
            <span aria-hidden="true" />{year}
          </button>
        ))}
      </div>
      <div className="timeline-detail" aria-live="polite">
        <div>
          <span className={'tag ' + (item.year > 2026 ? 'scenario' : '')}>{item.year > 2026 ? 'Speculative' : 'Historical archive'}</span>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </div>
        {item.path && <Link className="icon-link" to={item.path} aria-label={'Explore ' + item.title}><ArrowUpRight size={20} /></Link>}
      </div>
    </div>
  )
}
