import Room from '../components/Room'
import exhibits from '../data/medicine.json'
import { rooms } from '../data/rooms'

export default function Medicine() {
  return <Room index={3} room={rooms[3]} items={exhibits} />
}
