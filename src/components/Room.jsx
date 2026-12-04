import Emblem from './Emblem'
import Exhibits from './Exhibits'

export default function Room({ room, index, items, children }) {
  return (
    <div data-theme={room.theme}>
      <section className="room-hero">
        <div className="wrap room-hero-inner">
          <div><p className="eyebrow"><span className="signal" /> Room {String(index + 1).padStart(2, '0')} / 06</p>
            <h1>{room.name}</h1><p>{room.intro}</p></div>
          <div className="room-emblem"><Emblem theme={room.theme} size={92} /></div>
        </div>
      </section>
      <section className="section wrap" aria-labelledby="collection">
        <h2 id="collection">The collection</h2>
        <Exhibits items={items} theme={room.theme} />
      </section>
      {children}
    </div>
  )
}
