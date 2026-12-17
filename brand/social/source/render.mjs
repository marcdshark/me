// Renders banner.html to PNGs for each platform and variant, in one headless Chrome over raw CDP.
import { spawn } from 'node:child_process'
import { writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const [outDir, dracoPath] = process.argv.slice(2)
const page = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), 'banner.html')).href
const [customName, customSize = '1200x627'] = (process.argv[5] || '').split(':')
const PLATFORMS = customName ? { [customName]: customSize.split('x').map(Number) } : { x: [1500, 500], linkedin: [1584, 396] }
const VARIANTS = (process.argv[4] || 'glow,wash,school,trail,dark').split(',')
const port = 9335
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
  '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'banner-'))}`,
  '--no-first-run', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
try {
  let target
  for (let i = 0; i < 40 && !target; i++) { await sleep(250); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page') } catch {} }
  const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r))
  let id = 0; const pending = new Map()
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) } }
  const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })) })
  await send('Page.enable')
  for (const [platform, [width, height]] of Object.entries(PLATFORMS)) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false })
    for (const v of VARIANTS) {
      await send('Page.navigate', { url: `${page}?v=${v}&draco=${encodeURIComponent(pathToFileURL(dracoPath).href)}` })
      await sleep(800)
      await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 700)))', awaitPromise: true })
      const shot = await send('Page.captureScreenshot', { format: 'png' })
      const file = join(outDir, process.argv[5] ? `${platform}-${v}.png` : `${platform}-shark-${v}.png`)
      writeFileSync(file, Buffer.from(shot.result.data, 'base64'))
      console.log(file)
    }
  }
  ws.close()
} finally { chrome.kill() }
process.exit(0) // the open CDP socket otherwise keeps node alive
