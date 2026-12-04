import Room from '../components/Room'
import exhibits from '../data/space.json'
import { rooms } from '../data/rooms'

export default function Space() {
  return <Room index={4} room={rooms[4]} items={exhibits} />
}
