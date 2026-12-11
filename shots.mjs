import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const BASE = process.env.BASE || 'http://127.0.0.1:8080'
const OUT = '/home/sandbox/shots'
const pages = [
  { path: '/', name: 'home' },
  { path: '/lessons/1-1/', name: 'lesson' },
  { path: '/exams/unit/', name: 'exam' },
  { path: '/progress/', name: 'progress' },
]

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
})

const errors = []
for (const vp of [{ w: 1280, h: 900, tag: 'desk' }, { w: 390, h: 844, tag: 'mob' }]) {
  const page = await browser.newPage()
  await page.setViewport({ width: vp.w, height: vp.h, deviceScaleFactor: 1 })
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${vp.tag}] console: ${m.text()}`) })
  page.on('pageerror', (e) => errors.push(`[${vp.tag}] pageerror: ${e.message}`))
  for (const p of pages) {
    await page.goto(BASE + p.path, { waitUntil: 'networkidle2', timeout: 45000 })
    await new Promise((r) => setTimeout(r, 700))
    if (p.name === 'lesson') {
      // start the board and let it draw
      const btn = await page.$('button[aria-label="تشغيل الشرح"]')
      if (btn) { await btn.click(); await new Promise((r) => setTimeout(r, 9000)) }
    }
    await page.screenshot({ path: `${OUT}/${p.name}-${vp.tag}.png`, fullPage: p.name !== 'lesson' })
    console.log('shot', p.name, vp.tag)
  }
  await page.close()
}
await browser.close()
fs.writeFileSync(`${OUT}/errors.txt`, errors.join('\n') || 'none')
console.log('ERRORS:', errors.length ? '\n' + errors.join('\n') : 'none')
