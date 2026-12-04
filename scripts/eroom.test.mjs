import assert from 'node:assert/strict'
import test from 'node:test'
import { score } from '../src/services/ecoScoring.js'
import { summarize } from '../src/services/performanceTracker.js'
import { uniqueTransfers } from '../src/services/sessionTracker.js'

const transfer = (transferred, complete = true) => ({ transferred, complete })

test('a first visit has no comparator', () => {
  assert.equal(score(transfer(400_000), null).label, 'First room · baseline')
  assert.equal(score(null, null).label, 'Measuring…')
})

test('the exact two-thirds boundary is inclusive and nearby failures stay failures', () => {
  assert.equal(score(transfer(266_666), transfer(400_000)).tone, 'good')
  assert.equal(score(transfer(266_667), transfer(400_000)).tone, 'bad')
  assert.equal(score(transfer(200_000), transfer(300_000)).tone, 'good')
  assert.equal(score(transfer(180_000), transfer(240_000)).reduction, 0.25)
})

test('the floor allows small rooms but does not allow a route back over the cap', () => {
  assert.equal(score(transfer(100_000), transfer(110_000)).tone, 'good')
  assert.equal(score(transfer(100_000), transfer(84_000)).tone, 'good')
  assert.equal(score(transfer(100_001), transfer(84_000)).tone, 'bad')
  assert.equal(score(transfer(100_000), transfer(84_000), 80_000).tone, 'bad')
})

test('cache, failed responses and interrupted samples cannot certify a reduction', () => {
  const cached = summarize([{ transferSize: 0, decodedBodySize: 9000 }])
  assert.equal(cached.transferred, 0)
  assert.equal(cached.decoded, 9000)
  assert.equal(cached.complete, false)
  assert.equal(score(transfer(2000), cached).label, 'Unverified')
  assert.equal(score(cached, transfer(180_000)).label, 'Unverified')
  assert.equal(summarize([{ transferSize: 300, responseStatus: 404 }]).complete, false)
  assert.equal(summarize([{ transferSize: 1000, decodedBodySize: 800 }], { interrupted: true }).complete, false)
  assert.equal(summarize([]).complete, false)
})

test('the session counts only the first positive transfer per normalized resource URL', () => {
  const url = 'https://museum.test/'
  const totals = uniqueTransfers([
    { name: url, entryType: 'navigation', transferSize: 300 },
    { name: url + 'future', entryType: 'navigation', transferSize: 400 },
    { name: url + 'room.js', transferSize: 0 },
    { name: url + 'room.js', transferSize: 50 },
    { name: url + 'room.js#x', transferSize: 59 },
    { name: url + 'room.js?version=2', transferSize: 60 },
  ])
  assert.equal(totals.size, 3)
  assert.equal([...totals.values()].reduce((a, b) => a + b, 0), 410)
})
