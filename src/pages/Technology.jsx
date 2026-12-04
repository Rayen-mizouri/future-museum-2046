import Room from '../components/Room'
import exhibits from '../data/technology.json'
import { rooms } from '../data/rooms'

export default function Technology() {
  return <Room index={1} room={rooms[1]} items={exhibits} />
}
