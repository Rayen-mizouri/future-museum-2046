import { Atom, Cpu, Gamepad2, HeartPulse, Leaf, Orbit, Sparkles } from 'lucide-react'

const icons = { museum: Atom, technology: Cpu, environment: Leaf, medicine: HeartPulse, space: Orbit, future: Sparkles, game: Gamepad2 }

export default function Emblem({ theme, size = 24 }) {
  const Icon = icons[theme] ?? Atom
  return <Icon size={size} strokeWidth={1.45} aria-hidden="true" />
}
