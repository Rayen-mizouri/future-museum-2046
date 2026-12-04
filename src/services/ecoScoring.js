export const DEFAULT_FLOOR = 100_000

export function score(current, previous, floor = DEFAULT_FLOOR) {
  if (!current) return { label: 'Measuring…', tone: 'neutral', reduction: null }
  if (!previous) {
    const baseline = current.first !== false
    return { label: baseline ? 'First room · baseline' : 'Unverified', tone: baseline ? 'neutral' : 'warn', reduction: null }
  }
  if (!current.complete || !previous.complete) return { label: 'Unverified', tone: 'warn', reduction: null }
  const reduction = previous.transferred > 0 ? 1 - current.transferred / previous.transferred : null
  const allowance = Math.max(floor, previous.transferred * (2 / 3))
  const allowed = current.transferred <= allowance
  const label = allowed
    ? (current.transferred <= floor ? 'Compliant · at or below floor' : 'Compliant')
    : 'Not compliant'
  return { label, tone: allowed ? 'good' : 'bad', reduction }
}
