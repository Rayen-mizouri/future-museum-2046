import { useEffect, useRef, useState } from 'react'
import { Gamepad2, Maximize, Minimize, Play, Square } from 'lucide-react'
import Emblem from '../components/Emblem'
import { bonus } from '../data/rooms'

const GAME_URL = '/mnemosyne/index.html'

const challenges = [
  ['Terminal 01', 'Digital forensics', 'Read authentication logs and spot the IP behind repeated failed admin logins followed by a success.'],
  ['Terminal 02', 'Cryptography', 'Decrypt an intercepted message by finding the right Caesar cipher shift.'],
  ['Terminal 03', 'Network security', 'Allow or block six packets: tell insecure services apart from legitimate HTTPS.'],
]

const controls = [
  ['W / Z, A / Q, S, D', 'Move'],
  ['Mouse', 'Look around'],
  ['Shift', 'Sprint'],
  ['Space', 'Jump'],
  ['E', 'Use terminals and the core'],
  ['Esc', 'Release the mouse'],
]

export default function Game() {
  const [playing, setPlaying] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const frame = useRef(null)

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === frame.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  function toggleFullscreen() {
    const el = frame.current
    if (!el) return
    if (document.fullscreenElement) document.exitFullscreen()
    else (el.requestFullscreen?.() ?? Promise.reject()).then(() => el.contentWindow?.focus()).catch(() => {})
  }

  function stop() {
    if (document.fullscreenElement) document.exitFullscreen()
    setPlaying(false)
  }

  return (
    <div data-theme="game">
      <section className="room-hero">
        <div className="wrap room-hero-inner">
          <div><p className="eyebrow"><span className="signal" /> Bonus game</p>
            <h1>{bonus.name}</h1><p>{bonus.intro}</p></div>
          <div className="room-emblem"><Emblem theme="game" size={92} /></div>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="game-play">
        <h2 id="game-play">Project MNEMOSYNE</h2>
        <p>The museum’s preservation AI has been corrupted. You have three minutes to recover three data shards, solve the security challenges, dodge hostile virus entities and reach the central core.</p>
        <div className="game-stage">
          {playing ? (
            <iframe ref={frame} className="game-frame" title="Project MNEMOSYNE, 3D cyber escape" src={GAME_URL} allow="fullscreen; pointer-lock" />
          ) : (
            <div className="game-poster">
              <Gamepad2 size={42} aria-hidden="true" />
              <p>The 3D engine (about 0.7 MB) loads only when you press play, so this page stays light until you choose to start.</p>
              <button type="button" className="primary" onClick={() => setPlaying(true)}><Play size={18} aria-hidden="true" /> Launch the game</button>
            </div>
          )}
        </div>
        <div className="hero-actions">
          {playing && <button type="button" className="secondary" onClick={stop}><Square size={16} aria-hidden="true" /> Stop and unload the game</button>}
          {playing && <button type="button" className="secondary" onClick={toggleFullscreen} aria-pressed={fullscreen}>
            {fullscreen ? <Minimize size={16} aria-hidden="true" /> : <Maximize size={16} aria-hidden="true" />} {fullscreen ? 'Exit fullscreen' : 'Fullscreen'}</button>}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="game-challenges">
        <h2 id="game-challenges">Three cybersecurity challenges</h2>
        <div className="featured">
          {challenges.map(([tag, title, text]) => (
            <div className="featured-link game-card" key={title}><span className="tag">{tag}</span><strong>{title}</strong><span>{text}</span></div>
          ))}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="game-controls">
        <h2 id="game-controls">Controls</h2>
        <dl className="game-controls">
          {controls.map(([keys, action]) => <div key={keys}><dt><kbd>{keys}</kbd></dt><dd>{action}</dd></div>)}
        </dl>
      </section>
    </div>
  )
}