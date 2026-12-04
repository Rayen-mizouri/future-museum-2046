import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Menu, X } from 'lucide-react'
import { Link, NavLink, Navigate, useLocation } from 'react-router-dom'
import EcoTracker from './components/EcoTracker'
import Emblem from './components/Emblem'
import { bonus, rooms } from './data/rooms'
import { DEFAULT_FLOOR } from './services/ecoScoring'
import { entriesSince, finishMeasurement, summarize } from './services/performanceTracker'
import { watchSession } from './services/sessionTracker'

const pages = [
  lazy(() => import('./pages/Home')),
  lazy(() => import('./pages/Technology')),
  lazy(() => import('./pages/Environment')),
  lazy(() => import('./pages/Medicine')),
  lazy(() => import('./pages/Space')),
  lazy(() => import('./pages/Future')),
  lazy(() => import('./pages/CyberEscapeChallenge'))
]
const allRooms = [...rooms, bonus]

function Header({ locationKey }) {
  const [menuKey, setMenuKey] = useState(null)
  const toggle = useRef(null)
  const open = menuKey === locationKey
  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link className="brand" to="/"><span className="brand-icon"><Emblem theme="museum" size={27} /></span><span>FUTURE MUSEUM <b>2046</b></span></Link>
        <button className="menu-toggle icon-link" type="button" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="museum-nav" ref={toggle}
          onClick={() => setMenuKey(open ? null : locationKey)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
        <nav id="museum-nav" className={open ? 'site-nav open' : 'site-nav'} aria-label="Museum rooms"
          onKeyDown={event => { if (event.key === 'Escape' && open) { setMenuKey(null); toggle.current.focus() } }}>
          {allRooms.map(room => <NavLink to={room.path} end key={room.path} onClick={() => setMenuKey(null)}>{room.short}</NavLink>)}
        </nav>
      </div>
    </header>
  )
}

function RoomNavigation({ index }) {
  if (index >= rooms.length) return (
    <nav className="wrap room-nav" aria-label="Continue your journey">
      <Link className="secondary" to="/"><ArrowLeft size={17} /> <span>Back to the <strong>Museum Entrance</strong></span></Link>
    </nav>
  )
  const previous = rooms[index - 1]
  const next = rooms[index + 1]
  return (
    <nav className="wrap room-nav" aria-label="Continue your journey">
      {previous && <Link className="secondary" to={previous.path}><ArrowLeft size={17} /> <span>Previous room <strong>{previous.name}</strong></span></Link>}
      {next && <Link className="secondary next-room" to={next.path}><span>Next room <strong>{next.name}</strong></span> <ArrowRight size={17} /></Link>}
    </nav>
  )
}

class RoomBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    const { report, visit } = this.props
    report(visit, summarize(entriesSince(visit.start, visit.first), { failed: true }))
  }

  render() {
    if (!this.state.failed) return this.props.children
    return <section className="wrap section"><h1>Room unavailable</h1><p>The room’s files could not be loaded.</p><button type="button" className="primary" onClick={() => window.location.reload()}>Reload the room</button></section>
  }
}

function ReadyRoom({ Page, visit, report, root }) {
  useEffect(() => {
    if (!visit.first) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      root.current?.focus({ preventScroll: true })
    }
    return finishMeasurement(visit, root.current, current => report(visit, current))
  }, [visit, report, root])
  return <Page />
}

function Visit({ index, locationKey, path, started, pending, report }) {
  const root = useRef(null)
  const [visit] = useState(() => {
    const first = started.current.size === 0
    return { id: locationKey, path, first, start: first ? 0 : performance.now(),
      revisited: started.current.has(path), interrupted: pending.current }
  })
  useLayoutEffect(() => {
    started.current.add(path)
    pending.current = true
    document.title = allRooms[index].name + ' · Future Museum 2046'
  }, [path, index, started, pending])
  const Page = pages[index]
  return (
    <main id="main" ref={root} tabIndex={-1} className="room-content">
      <RoomBoundary report={report} visit={visit}>
        <Suspense fallback={<p className="wrap section" role="status">Opening room…</p>}>
          <ReadyRoom Page={Page} visit={visit} report={report} root={root} />
          <RoomNavigation index={index} />
        </Suspense>
      </RoomBoundary>
    </main>
  )
}

export default function App() {
  const location = useLocation()
  const path = location.pathname.replace(/\/+$/, '') || '/'
  const index = allRooms.findIndex(room => room.path === path)
  const started = useRef(new Set())
  const pending = useRef(false)
  const [measurements, setMeasurements] = useState({ current: null, previous: null })
  const [floor, setFloor] = useState(DEFAULT_FLOOR)
  const [total, setTotal] = useState(0)

  useEffect(() => watchSession(setTotal), [])
  const report = useCallback((visit, current) => {
    pending.current = false
    setMeasurements(last => ({ previous: visit.interrupted ? null : last.current, current: { ...current, id: visit.id, first: visit.first } }))
  }, [])

  if (index < 0) return <Navigate replace to="/" />
  const ready = measurements.current?.id === location.key
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header locationKey={location.key} />
      <Visit key={location.key} locationKey={location.key} path={path} index={index} report={report} started={started} pending={pending} />
      <footer className="footer"><div className="wrap"><span>Future Museum 2046</span><span>Nuit de l’Info 2026 · EROOM</span></div></footer>
      <EcoTracker current={ready ? measurements.current : null} previous={ready ? measurements.previous : measurements.current} floor={floor} setFloor={setFloor} total={total} index={index} />
    </>
  )
}
