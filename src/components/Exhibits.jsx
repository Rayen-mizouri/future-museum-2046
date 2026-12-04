import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import Emblem from './Emblem'

function ExhibitDialog({ exhibit, close }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => { if (element.open) element.close() }
  }, [])

  return (
    <dialog ref={dialog} className="exhibit-dialog" aria-labelledby="exhibit-title"
      onClose={close} onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}>
      <div className="dialog-body">
        <button type="button" className="icon-link dialog-close" aria-label="Close exhibit" onClick={() => dialog.current.close()}><X size={20} /></button>
        <div className="meta"><span className={'tag ' + (exhibit.year > 2026 ? 'scenario' : '')}>{exhibit.year > 2026 ? 'Speculative' : 'Historical'}</span><time>{exhibit.year}</time></div>
        <h2 id="exhibit-title">{exhibit.name}</h2>
        <p>{exhibit.description}</p>
        <h3>Impact on humanity</h3>
        <p>{exhibit.impact}</p>
        {exhibit.source && <a className="text-link" href={exhibit.source} target="_blank" rel="noreferrer">Read the source <ArrowUpRight size={16} /><span className="sr-only"> (opens in a new tab)</span></a>}
      </div>
    </dialog>
  )
}

export default function Exhibits({ items, theme, filterable = true }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All categories')
  const [era, setEra] = useState('All eras')
  const [exhibit, setExhibit] = useState(null)
  const trigger = useRef(null)
  const needle = query.trim().toLowerCase()
  const categories = ['All categories', ...new Set(items.map(item => item.category))]
  const visible = items.filter(item => {
    const historical = item.year <= 2026
    const matchesEra = era === 'All eras' || (era === 'Historical' ? historical : !historical)
    const matchesCategory = category === 'All categories' || item.category === category
    const matchesQuery = [item.name, item.category, item.description, item.impact, item.year].join(' ').toLowerCase().includes(needle)
    return matchesEra && matchesCategory && matchesQuery
  })
  return (
    <>
      {filterable && <div className="filters">
        <label className="search"><Search size={18} aria-hidden="true" /><span className="sr-only">Search exhibits</span><input type="search" placeholder="Search this room" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <label><span className="sr-only">Category</span><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(option => <option key={option}>{option}</option>)}</select></label>
        <label><span className="sr-only">Era</span><select value={era} onChange={e => setEra(e.target.value)}>{['All eras', 'Historical', 'Speculative'].map(option => <option key={option}>{option}</option>)}</select></label>
        <span className="result-count" role="status">{visible.length} {visible.length === 1 ? 'exhibit' : 'exhibits'}</span>
      </div>}
      {visible.length === 0 && <p className="empty">No exhibits match your filters.</p>}
      <div className="exhibits">
        {visible.map(item => (
          <article className="exhibit" data-theme={theme} key={item.name}>
            <div className="exhibit-art"><Emblem theme={theme} size={45} /></div>
            <div className="exhibit-body">
              <div className="meta"><span className={'tag ' + (item.year > 2026 ? 'scenario' : '')}>{item.year > 2026 ? 'Speculative' : 'Historical'}</span><time>{item.year}</time></div>
              <h3>{item.name}</h3><p>{item.description}</p>
              <button className="text-link" type="button" onClick={event => { trigger.current = event.currentTarget; setExhibit(item) }}>View exhibit <ArrowUpRight size={16} /><span className="sr-only"> {item.name}</span></button>
            </div>
          </article>
        ))}
      </div>
      {exhibit && <ExhibitDialog exhibit={exhibit} close={() => { setExhibit(null); trigger.current?.focus() }} />}
    </>
  )
}
