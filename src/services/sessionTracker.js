const key = 'future-museum-transfers-v1'

function resourceKey(entry) {
  const url = new URL(entry.name)
  url.hash = ''
  if (entry.entryType === 'navigation') {
    return url.origin + '/#museum-document'
  }
  return url.href
}

export function uniqueTransfers(entries, known = new Map()) {
  for (const entry of entries) {
    if (!(entry.transferSize > 0)) continue
    const key = resourceKey(entry)
    if (!known.has(key)) known.set(key, entry.transferSize)
  }
  return known
}

export function watchSession(onTotal) {
  let known = new Map()
  try { known = new Map(JSON.parse(sessionStorage.getItem(key) ?? '[]')) }
  catch { /* Storage can be unavailable in private or restricted contexts. */ }

  function add(entries) {
    const count = known.size
    uniqueTransfers(entries, known)
    onTotal([...known.values()].reduce((sum, bytes) => sum + bytes, 0))
    if (known.size === count) return
    try { sessionStorage.setItem(key, JSON.stringify([...known])) }
    catch { /* The in-memory total remains available for this document. */ }
  }
  performance.setResourceTimingBufferSize?.(1500)
  add([...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')])
  // The initial navigation can be exposed before its transfer fields become final.
  function afterLoad() { add(performance.getEntriesByType('navigation')) }
  window.addEventListener('load', afterLoad, { once: true })
  if (!window.PerformanceObserver || !PerformanceObserver.supportedEntryTypes?.includes('resource')) {
    const timer = setInterval(() => add(performance.getEntriesByType('resource')), 500)
    return () => { clearInterval(timer); window.removeEventListener('load', afterLoad) }
  }
  const observer = new PerformanceObserver(list => add(list.getEntries()))
  observer.observe({ type: 'resource', buffered: true })
  return () => { observer.disconnect(); window.removeEventListener('load', afterLoad) }
}
