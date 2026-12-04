import { useRef, useState } from 'react'
import { ChevronDown, Leaf, TriangleAlert } from 'lucide-react'
import { score } from '../services/ecoScoring'
import { rooms } from '../data/rooms'

function weight(bytes) {
  if (bytes == null) return '—'
  if (bytes >= 1_000_000) return (bytes / 1_000_000).toFixed(2) + ' MB'
  if (bytes > 0 && bytes < 100) return bytes + ' B'
  return (bytes / 1_000).toLocaleString('en', { maximumFractionDigits: 2 }) + ' KB'
}

export default function EcoTracker({ current, previous, floor, setFloor, total, index }) {
  const toggle = useRef(null)
  const [expanded, setExpanded] = useState(false)
  const [draft, setDraft] = useState(String(floor / 1000))
  const result = score(current, previous, floor)
  const warnings = [...(current?.warnings ?? []), ...(previous?.warnings.length ? ['The previous room also has an incomplete or cache-affected measurement.'] : [])]
  return (
    <aside className="eco-tracker" aria-label="EROOM eco tracker" data-state={result.tone}
      onKeyDown={event => {
        if (event.key === 'Escape' && expanded) {
          setExpanded(false)
          toggle.current?.focus()
        }
      }}>
      <button className="eco-toggle" ref={toggle} type="button" aria-expanded={expanded} aria-controls="eco-details" onClick={() => setExpanded(!expanded)}>
        <span className="eco-icon"><Leaf size={18} aria-hidden="true" /></span>
        <span><strong>Eco tracker</strong><small>{index < rooms.length ? `${index + 1} of ${rooms.length} rooms` : 'Bonus game'} · {current ? weight(current.transferred) : 'Measuring…'}</small></span>
        {warnings.length > 0 && <TriangleAlert className="eco-alert" size={15} aria-hidden="true" />}
        <ChevronDown className={expanded ? 'chevron open' : 'chevron'} size={17} aria-hidden="true" />
      </button>
      <span className="sr-only" role="status">{result.label}{warnings.length ? '. Measurement warning.' : ''}</span>
      <div className="eco-progress" role="progressbar" aria-label="Museum position" aria-valuenow={Math.min(index + 1, rooms.length)} aria-valuemin={1} aria-valuemax={rooms.length}><span style={{ width: Math.min(index + 1, rooms.length) / rooms.length * 100 + '%' }} /></div>
      <div id="eco-details" className="eco-details" hidden={!expanded}>
        <p className="eco-status" key={current?.id ?? 'pending'}>{result.label}</p>
        <dl>
          <div><dt>Current page transfer</dt><dd data-bytes={current?.transferred}>{weight(current?.transferred)}</dd></div>
          <div><dt>Previous page transfer</dt><dd data-bytes={previous?.transferred}>{weight(previous?.transferred)}</dd></div>
          <div><dt>Reduction</dt><dd>{result.reduction == null ? '—' : (result.reduction * 100).toFixed(2) + '%'}</dd></div>
          <div><dt>Session transfer · unique</dt><dd data-bytes={total}>{weight(total)}</dd></div>
          <div><dt>Current decoded body</dt><dd>{weight(current?.decoded)}</dd></div>
          <div><dt>Minimum threshold</dt><dd>{weight(floor)}</dd></div>
        </dl>
        {warnings.length > 0 && <ul className="eco-warnings">{warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>}
        <details className="eco-method"><summary>How this is measured</summary>
          <p>Browser Resource Timing records the transfer from navigation until the room settles. The first room includes the HTML document. Decoded bytes reflect the observed uncompressed bodies. The session counts the first observed positive transfer per URL and counts the shared museum document once.</p>
          <p>A measured room must weigh at most two thirds of the previous measured transfer, or stay within the minimum threshold when that is higher. Cache and incomplete measurements can prevent comparison. 1 KB = 1,000 bytes.</p>
          <form onSubmit={event => { event.preventDefault(); setFloor(Number(draft) * 1000) }}>
            <label htmlFor="floor">Minimum threshold (KB)</label><div><input id="floor" type="number" min="1" max="100000" step="1" required value={draft} onChange={e => setDraft(e.target.value)} /><button type="submit">Apply</button></div>
          </form>
        </details>
      </div>
    </aside>
  )
}
