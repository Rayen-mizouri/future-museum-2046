import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { rooms } from '../src/data/rooms.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const address = 'http://127.0.0.1:4179'
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4179', '--strictPort'], { cwd: root, stdio: 'pipe' })
let browser

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite preview failed to start.')
    try { if ((await fetch(address)).ok) return }
    catch { /* Server is still starting. */ }
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  throw new Error('Vite preview did not start.')
}

const errors = []
function watchErrors(page) {
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => { if (response.url().startsWith(address) && response.status() >= 400) errors.push(response.status() + ' ' + response.url()) })
  page.on('requestfailed', request => errors.push(request.url() + ' ' + request.failure()?.errorText))
}
async function heading(page, title) {
  await page.getByRole('heading', { level: 1, name: title }).waitFor()
}
async function currentBytes(page) {
  const compact = page.locator('.eco-toggle')
  await page.waitForFunction(() => !document.querySelector('.eco-toggle small').textContent.includes('Measuring'))
  if ((await compact.getAttribute('aria-expanded')) === 'false') await compact.click()
  const status = await page.locator('.eco-status').textContent()
  const rows = await page.locator('.eco-details dd').evaluateAll(items => items.map(item => ({
    text: item.textContent, bytes: item.hasAttribute('data-bytes') ? Number(item.dataset.bytes) : null,
  })))
  const warnings = await page.locator('.eco-warnings li').allTextContents()
  return { status, currentBytes: rows[0].bytes, previousBytes: rows[1].bytes, reduction: rows[2].text, sessionBytes: rows[3].bytes, warnings }
}
async function expectedSession(page) {
  return page.evaluate(() => {
    const resources = performance.getEntriesByType('resource')
    const navigation = performance.getEntriesByType('navigation')[0]
    const unique = new Map()
    for (const entry of resources) {
      const url = entry.name.split('#')[0]
      if (entry.transferSize > 0 && !unique.has(url)) unique.set(url, entry.transferSize)
    }
    return (navigation?.transferSize ?? 0) + [...unique.values()].reduce((a, b) => a + b, 0)
  })
}

try {
  await waitForServer()
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 950 } })
  const page = await desktop.newPage()
  watchErrors(page)
  const cdp = await desktop.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
  await page.goto(address)
  await heading(page, 'A Journey Through Humanity’s Greatest Achievements')
  if (process.env.MUSEUM_SCREENSHOT_DIR) await page.screenshot({ path: process.env.MUSEUM_SCREENSHOT_DIR + '/museum-desktop.png', animations: 'disabled' })
  const results = [await currentBytes(page)]
  assert.match(results[0].status, /baseline/)
  assert.ok(results[0].currentBytes > 0)
  assert.equal(results[0].sessionBytes, await expectedSession(page))
  await page.getByRole('button', { name: '2046', exact: true }).click()
  await page.getByRole('heading', { name: 'The future is in your hands' }).waitFor()
  await page.getByRole('link', { name: 'Start Your Journey' }).click()
  await heading(page, rooms[1].name)
  results.push(await currentBytes(page))

  await page.getByRole('searchbox', { name: 'Search exhibits' }).fill('AlexNet')
  assert.equal(await page.locator('.exhibit').count(), 1)
  const openExhibit = page.getByRole('button', { name: /View exhibit AlexNet/ })
  await openExhibit.focus()
  await page.keyboard.press('Enter')
  await page.getByRole('dialog').waitFor()
  assert.equal(await page.getByRole('dialog').getByRole('heading', { name: 'AlexNet' }).count(), 1)
  assert.match(await page.getByRole('link', { name: /Read the source/ }).getAttribute('href'), /^https:/)
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  assert.equal(await openExhibit.evaluate(el => document.activeElement === el), true)
  await page.getByRole('searchbox').fill('')
  await page.getByRole('combobox', { name: 'Category' }).selectOption('Artificial intelligence')
  assert.equal(await page.locator('.exhibit').count(), 3)
  await page.getByRole('combobox', { name: 'Era' }).selectOption('Speculative')
  assert.equal(await page.locator('.exhibit').count(), 1)
  await page.getByRole('searchbox').fill('no exhibit possible')
  await page.getByText('No exhibits match your filters.').waitFor()

  for (let i = 2; i < rooms.length; i++) {
    await page.locator('.eco-toggle').click()
    await page.getByRole('link', { name: new RegExp('Next room ' + rooms[i].name) }).click()
    await heading(page, rooms[i].name)
    const snapshot = await currentBytes(page)
    results.push(snapshot)
    assert.equal(snapshot.previousBytes, results[i - 1].currentBytes)
    assert.equal(snapshot.sessionBytes, await expectedSession(page))
    assert.equal(snapshot.warnings.length, 0)
    assert.match(snapshot.status, /^Compliant/)
    assert.ok(snapshot.currentBytes <= Math.max(100_000, results[i - 1].currentBytes * 2 / 3))
    if (i === 2) {
      await page.locator('.eco-toggle').focus()
      await page.keyboard.press('Escape')
      const rainfall = page.getByRole('button', { name: 'Add a rain garden' })
      await rainfall.click()
      await page.getByText('A planted basin', { exact: false }).waitFor()
      assert.equal(await rainfall.getAttribute('aria-pressed'), 'true')
      await page.locator('.eco-toggle').click()
    }
  }

  const letter = 'In 2046, every neighborhood can repair what it owns.'
  await page.getByLabel('Your message to 2046').fill(letter)
  await page.getByRole('button', { name: 'Save message' }).click()
  await page.getByText('Your message was saved on this device.').waitFor()
  await page.locator('.eco-method summary').click()
  await page.getByRole('spinbutton', { name: 'Minimum threshold (KB)' }).fill('1')
  await page.getByRole('button', { name: 'Apply' }).click()
  const changedFloor = await currentBytes(page)
  const expectedThreshold = Math.max(1000, changedFloor.previousBytes * 2 / 3)
  assert.equal(changedFloor.status.startsWith('Compliant'), changedFloor.currentBytes <= expectedThreshold)
  await page.locator('.eco-method summary').click()
  await page.locator('.eco-toggle').click()
  await page.getByRole('link', { name: /Previous room Space/ }).click()
  await heading(page, rooms[4].name)
  const revisit = await currentBytes(page)
  assert.equal(revisit.status, 'Unverified')
  assert.ok(revisit.warnings.length > 0)
  assert.equal(revisit.sessionBytes, results.at(-1).sessionBytes)
  await page.goBack()
  await heading(page, rooms[5].name)
  await page.locator('blockquote').getByText(letter).waitFor()
  await page.getByRole('button', { name: 'Delete saved message' }).click()
  await page.getByText('Your saved message was deleted.').waitFor()
  if (await page.locator('.eco-toggle').getAttribute('aria-expanded') === 'true') await page.locator('.eco-toggle').click()
  await page.getByRole('link', { name: 'Restart the museum journey' }).click()
  await heading(page, 'A Journey Through Humanity’s Greatest Achievements')
  await desktop.close()

  const mobile = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  const phone = await mobile.newPage()
  watchErrors(phone)
  await phone.goto(address)
  await heading(phone, 'A Journey Through Humanity’s Greatest Achievements')
  assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true)
  await phone.waitForFunction(() => !document.querySelector('.eco-toggle small').textContent.includes('Measuring'))
  if (process.env.MUSEUM_SCREENSHOT_DIR) await phone.screenshot({ path: process.env.MUSEUM_SCREENSHOT_DIR + '/museum-mobile.png', animations: 'disabled' })
  for (const room of rooms.slice(1)) {
    await phone.getByRole('button', { name: 'Open navigation' }).click()
    await phone.getByRole('navigation', { name: 'Museum rooms' }).getByRole('link', { name: room.short, exact: true }).click()
    await heading(phone, room.name)
    assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true)
  }
  const warmRoute = await currentBytes(phone)
  await phone.goto(address + "/future?return=1")
  await heading(phone, rooms[5].name)
  const warmReload = await currentBytes(phone)
  assert.match(warmReload.status, /baseline/)
  assert.ok(warmReload.warnings.length > 0, 'warm document visit should show cache warnings')
  assert.ok(warmReload.sessionBytes >= warmRoute.sessionBytes)
  await mobile.close()

  // Verify direct URLs also work without an earlier entrance visit.
  const direct = await browser.newContext()
  const deep = await direct.newPage()
  watchErrors(deep)
  for (const room of rooms.slice(1)) {
    const response = await deep.goto(address + room.path)
    assert.equal(response.status(), 200)
    await heading(deep, room.name)
  }
  assert.deepEqual(errors, [])
  const report = { browser: 'Chromium ' + browser.version(), cleanProfileCacheDisabled: results.map((result, i) => ({ room: rooms[i].name, ...result })),
    inDocumentRevisit: revisit, cacheEnabledReturn: warmReload, mobileViewport: '375 × 812', desktopViewport: '1440 × 950',
    passed: ['Six routes and direct links', 'Timeline selection', 'Search and two filters', 'Keyboard dialog and focus restoration', 'Previous, next, return and restart', 'Mobile navigation and overflow', 'Sustainability choices', 'Future message persistence and delete', 'Session bytes matched independent timing totals', 'Default and changed EROOM floor', 'Cache warning on revisit and a warm document visit', 'No page errors or failed local requests'] }
  writeFileSync(new URL('../docs/browser-validation.json', import.meta.url), JSON.stringify(report, null, 2) + '\n')
  console.table(report.cleanProfileCacheDisabled)
  console.log('Chromium checks passed.')
} finally {
  await browser?.close()
  server.kill()
}
