export function summarize(entries, { revisited = false, timedOut = false, interrupted = false, failed = false } = {}) {
  let transferred = 0
  let decoded = 0
  let cached = 0
  let unknown = 0

  for (const entry of entries) {
    transferred += entry.transferSize || 0
    decoded += entry.decodedBodySize || 0
    const cacheAffected = entry.deliveryType === 'cache' || entry.responseStatus === 304
      || (entry.transferSize === 0 && entry.decodedBodySize > 0)
      || entry.encodedBodySize > entry.transferSize
    if (entry.responseStatus >= 400) unknown++
    else if (cacheAffected) cached++
    else if (!entry.transferSize) unknown++
  }

  const warnings = []
  if (cached || revisited) warnings.push('Cache or already-loaded modules can lower the recorded transfer.')
  if (unknown || !entries.length || failed) warnings.push('Some resource sizes are missing or a resource failed to load.')
  if (timedOut) warnings.push('The page did not settle before the measurement deadline.')
  if (interrupted) warnings.push('A prior navigation was interrupted and may overlap this measurement.')

  return { transferred, decoded, warnings, complete: warnings.length === 0 }
}

export function entriesSince(start, first, end = Infinity) {
  const resources = performance.getEntriesByType('resource')
    .filter(entry => entry.startTime >= start && entry.startTime <= end)
  return first ? [...performance.getEntriesByType('navigation'), ...resources] : resources
}

export function finishMeasurement(visit, root, callback) {
  let timer
  let previousCount = -1
  let quietSince = performance.now()
  const deadline = quietSince + 3000
  function check() {
    const now = performance.now()
    const entries = entriesSince(visit.start, visit.first, now)
    const images = [...(root?.querySelectorAll('img') ?? [])]
    const loaded = images.every(img => img.complete) && (!visit.first || document.readyState === 'complete')
    if (entries.length !== previousCount || !loaded) quietSince = now
    previousCount = entries.length
    const settled = loaded && now - quietSince >= 160
    if (settled || now >= deadline) {
      callback(summarize(entries, {
        revisited: visit.revisited,
        interrupted: visit.interrupted,
        timedOut: !settled,
        failed: images.some(img => img.complete && img.naturalWidth === 0),
      }))
      return
    }
    timer = setTimeout(check, 55)
  }
  check()
  return () => clearTimeout(timer)
}
