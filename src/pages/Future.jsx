import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCcw, Send } from 'lucide-react'
import Timeline from '../components/Timeline'
import Exhibits from '../components/Exhibits'
import Emblem from '../components/Emblem'
import exhibits from '../data/future.json'

const milestones = exhibits.map(({ year, name, impact }) => ({ year, title: name, text: impact }))
const storageKey = 'future-museum-letter'

function readMessage() {
  try { return localStorage.getItem(storageKey) ?? '' }
  catch { return '' }
}

function Letter() {
  const [saved, setSaved] = useState(readMessage)
  const [draft, setDraft] = useState(saved)
  const [status, setStatus] = useState('')
  function submit(event) {
    event.preventDefault()
    const message = draft.trim()
    if (!message) return setStatus('Enter a message before saving.')
    try {
      localStorage.setItem(storageKey, message)
      setSaved(message)
      setStatus('Your message was saved on this device.')
    } catch {
      setStatus('This browser blocked local storage. You can still copy your message.')
    }
  }
  function remove() {
    try {
      localStorage.removeItem(storageKey)
      setSaved('')
      setDraft('')
      setStatus('Your saved message was deleted.')
    } catch {
      setStatus('This browser blocked access to the saved message.')
    }
  }
  return (
    <section className="section wrap" aria-labelledby="letter-title">
      <div className="activity letter">
        <p className="eyebrow">A message to future generations</p>
        <h2 id="letter-title">What future will YOU build?</h2>
        <p>People in 2046 will inherit the choices we make today. Tell them about one thing you hope to build or protect.</p>
        <form onSubmit={submit}>
          <label htmlFor="letter">Your message to 2046</label>
          <textarea id="letter" required maxLength={280} rows={4} value={draft} onChange={e => setDraft(e.target.value)} aria-describedby="letter-note" />
          <p id="letter-note">{draft.length}/280 characters · Stored only in this browser.</p>
          <div className="hero-actions"><button type="submit" className="primary">Save message <Send size={16} /></button>
            {saved && <button type="button" className="secondary" onClick={remove}>Delete saved message</button>}</div>
          <p role="status">{status}</p>
        </form>
        {saved && <blockquote>{saved}</blockquote>}
      </div>
    </section>
  )
}

export default function Future() {
  return (
    <div data-theme="future">
      <section className="room-hero"><div className="wrap room-hero-inner">
        <div><p className="eyebrow"><span className="signal" /> Room 06 / 06</p><h1>The Future</h1>
          <p>What will we leave for the people who come after us?</p></div>
        <div className="room-emblem"><Emblem theme="future" size={92} /></div>
      </div></section>
      <section className="section wrap" aria-labelledby="future-timeline"><h2 id="future-timeline">Possible futures through 2046</h2><Timeline milestones={milestones} initial={2} /></section>
      <section className="section wrap" aria-labelledby="future-collection"><h2 id="future-collection">Imagined achievements</h2><Exhibits theme="future" items={exhibits} /></section>
      <Letter />
      <div className="wrap restart"><Link className="secondary" to="/"><RotateCcw size={17} /> Restart the museum journey</Link></div>
    </div>
  )
}
