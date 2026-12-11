import puppeteer from 'puppeteer-core'
const BASE = 'https://seifmedhat87-sudo.github.io/misbar-science'
const OUT = '/home/sandbox/shots'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--font-render-hinting=none'] })
const errors = []
const bad = []
for (const vp of [{ w: 1280, h: 900, tag: 'desk' }, { w: 390, h: 844, tag: 'mob' }]) {
  const page = await browser.newPage()
  await page.setViewport({ width: vp.w, height: vp.h })
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${vp.tag}] ${m.text()}`) })
  page.on('pageerror', (e) => errors.push(`[${vp.tag}] pageerror ${e.message}`))
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`[${vp.tag}] ${r.status()} ${r.url().slice(0, 120)}`) })

  await page.goto(BASE + '/', { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 500))
  await page.screenshot({ path: `${OUT}/live-home-${vp.tag}.png`, fullPage: vp.tag === 'desk' })

  await page.goto(BASE + '/lessons/1-1/', { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 600))
  const play = await page.$('button[aria-label="تشغيل الشرح"]')
  if (play) { await play.click(); await new Promise(r => setTimeout(r, 12000)) }
  await page.evaluate(() => { const el = document.querySelector('.board-paper'); el && el.scrollIntoView({ block: 'center' }) })
  await new Promise(r => setTimeout(r, 600))
  await page.screenshot({ path: `${OUT}/live-board-${vp.tag}.png` })
  const audio = await page.evaluate(() => {
    const t = document.querySelector('audio')
    return t ? { src: t.src.split('/').slice(-2).join('/'), time: Math.round(t.currentTime), dur: Math.round(t.duration || 0), paused: t.paused } : null
  })
  console.log(vp.tag, 'audio', JSON.stringify(audio))

  await page.goto(BASE + '/exams/unit/', { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 400))
  const start = await page.evaluateHandle(() => [...document.querySelectorAll('button')].find(b => b.textContent.includes('ابدأ الآن')))
  if (start.asElement()) { await start.asElement().click(); await new Promise(r => setTimeout(r, 800)) }
  await page.screenshot({ path: `${OUT}/live-exam-${vp.tag}.png` })

  await page.goto(BASE + '/progress/', { waitUntil: 'networkidle2' })
  await new Promise(r => setTimeout(r, 400))
  await page.screenshot({ path: `${OUT}/live-progress-${vp.tag}.png` })
  await page.close()
}
await browser.close()
console.log('ERRORS:', errors.length ? errors.slice(0, 8).join('\n') : 'none')
console.log('BAD:', bad.length ? [...new Set(bad)].slice(0, 8).join('\n') : 'none')
