import { ArrowDown, ArrowRight, ArrowUpRight, Gamepad2, Leaf } from 'lucide-react'
import { Link } from 'react-router-dom'
import Emblem from '../components/Emblem'
import Timeline from '../components/Timeline'
import entranceArt from "../assets/entrance.svg?no-inline"
import { bonus, rooms } from '../data/rooms'
import milestones from '../data/timeline.json'

const featured = [
  ['2007', 'The iPhone', 'A computer in your pocket.', 1],
  ['2020', 'mRNA vaccines', 'A new platform for immunization.', 3],
  ['2022', 'The Webb telescope', 'A deeper view of the universe.', 4],
]

export default function Home() {
  return (
    <>
      <section className="entrance" aria-labelledby="hero-title">
        <img className="entrance-art" src={entranceArt} alt="" fetchPriority="high" width="960" height="620" />
        <div className="hero-shade" />
        <div className="wrap entrance-inner">
          <div className="hero-copy">
            <p className="eyebrow"><span className="signal" /> The museum of tomorrow</p>
            <h1 id="hero-title">A Journey Through Humanity’s Greatest <span>Achievements</span></h1>
            <p className="hero-intro">From technologies that changed our lives to inventions still waiting to be imagined. Explore four decades of human ingenuity.</p>
            <div className="hero-actions">
              <Link className="primary" to="/technology">Start Your Journey <ArrowRight size={18} /></Link>
              <a className="secondary" href="#timeline">Explore the timeline <ArrowDown size={16} /></a>
            </div>
          </div>
          <div className="hero-caption"><span>2006 — 2046</span><small>Historical archive / possible futures</small></div>
        </div>
      </section>
      <section className="section wrap" aria-labelledby="timeline" >
        <p className="eyebrow">2006 — 2046</p>
        <h2 id="timeline" tabIndex={-1}>Explore the timeline</h2>
        <Timeline milestones={milestones} initial={1} />
      </section>
      <section className="section wrap" aria-labelledby="rooms-title">
        <h2 id="rooms-title">Explore the rooms</h2>
        <div className="rooms-grid">
          {rooms.slice(1).map((room, i) => (
            <Link to={room.path} key={room.path} data-theme={room.theme} className="room-link">
              <span className="room-link-top"><Emblem theme={room.theme} size={29} /><ArrowUpRight size={17} /></span>
              <span className="room-number">Room {String(i + 2).padStart(2, '0')}</span>
              <strong>{room.name}</strong>
            </Link>
          ))}
        </div>
      </section>
      <section className="section wrap" aria-labelledby="featured-title">
        <h2 id="featured-title">Featured innovations</h2>
        <div className="featured">
          {featured.map(([year, title, description, room]) => (
            <Link className="featured-link" key={title} to={rooms[room].path}>
              <span className="tag">{year}</span><strong>{title}</strong><span>{description}</span><ArrowUpRight size={17} />
            </Link>
          ))}
        </div>
      </section>
      <section className="section wrap" aria-labelledby="game-title">
        <Link to={bonus.path} data-theme="game" className="game-banner">
          <Gamepad2 size={34} aria-hidden="true" />
          <span><small>Bonus game</small><strong id="game-title">Archive Escape</strong>
            <span>Recover three data shards and beat three cybersecurity challenges before the archive is erased.</span></span>
          <ArrowUpRight size={20} aria-hidden="true" />
        </Link>
      </section>
      <section className="section wrap" aria-labelledby="commitment">
        <div className="eco-callout"><Leaf size={29} aria-hidden="true" /><div>
          <h2 id="commitment">Discover the future without consuming it.</h2>
          <p>The EROOM tracker shows how much data each room transfers. This museum loads rooms on demand and uses lightweight illustrations.</p>
        </div></div>
      </section>
    </>
  )
}
