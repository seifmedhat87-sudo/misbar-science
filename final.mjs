import puppeteer from 'puppeteer-core'
const BASE = 'https://seifmedhat87-sudo.github.io/misbar-science'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const errs = []
// mobile: lesson + fullscreen board
const m = await b.newPage()
m.on('pageerror', e => errs.push(e.message))
m.on('console', c => { if (c.type() === 'error') errs.push(c.text()) })
await m.setViewport({ width: 390, height: 844 })
await m.goto(BASE + '/lessons/1-1/', { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 800))
const play = await m.$('button[aria-label="تشغيل الشرح"]')
if (play) await play.click()
await new Promise(r => setTimeout(r, 9000))
await m.evaluate(() => document.querySelector('.board-paper')?.scrollIntoView({ block: 'center' }))
await new Promise(r => setTimeout(r, 500))
await m.screenshot({ path: '/home/sandbox/shots/final-board-mob.png' })
const fs = await m.$('button[aria-label="تكبير اللوحة"]')
if (fs) { await fs.click(); await new Promise(r => setTimeout(r, 900)) }
await m.screenshot({ path: '/home/sandbox/shots/final-full-mob.png' })
// desktop home
const d = await b.newPage()
await d.setViewport({ width: 1280, height: 900 })
await d.goto(BASE + '/', { waitUntil: 'networkidle2' })
await new Promise(r => setTimeout(r, 600))
await d.screenshot({ path: '/home/sandbox/shots/final-home-desk.png', fullPage: false })
console.log('ERRS:', errs.length ? errs.slice(0,3).join(' ; ') : 'none')
await b.close()
