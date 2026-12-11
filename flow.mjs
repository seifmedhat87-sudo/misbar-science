import puppeteer from 'puppeteer-core'
const BASE = 'https://seifmedhat87-sudo.github.io/misbar-science'
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const p = await b.newPage()
const errs = []
p.on('pageerror', e => errs.push(e.message))
p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
await p.setViewport({ width: 390, height: 844 })
await p.goto(BASE + '/exams/sec-1-1-s1/', { waitUntil: 'networkidle2' })
const clickText = async (t) => {
  const h = await p.evaluateHandle((t) => [...document.querySelectorAll('button,a')].find(e => e.textContent.trim().includes(t)), t)
  if (h.asElement()) { await h.asElement().click(); return true }
  return false
}
await clickText('ابدأ الآن')
await new Promise(r => setTimeout(r, 600))
// answer up to 5 questions
for (let i = 0; i < 5; i++) {
  const opts = await p.$$('div.surface button')
  const answered = await p.evaluate(() => {
    const btns = [...document.querySelectorAll('button')].filter(b => /^\d/.test(b.textContent.trim()) && b.textContent.trim().length < 4)
    return btns.length
  })
  const optBtns = await p.evaluateHandle(() => {
    const card = document.querySelector('div.surface')
    return [...card.querySelectorAll('button')].filter(b => b.textContent.trim().length > 1 && !b.textContent.includes('للمراجعة'))
  })
  const list = await optBtns.evaluate(els => els.length)
  if (list > 2) { const el = await optBtns.evaluateHandle(els => els[1]); await el.asElement().click() }
  await new Promise(r => setTimeout(r, 250))
  await clickText('التالي')
  await new Promise(r => setTimeout(r, 350))
}
await clickText('تسليم')
await new Promise(r => setTimeout(r, 400))
await clickText('تسليم')
await new Promise(r => setTimeout(r, 1200))
await p.screenshot({ path: '/home/sandbox/shots/live-result-mob.png', fullPage: false })
const txt = await p.evaluate(() => document.body.innerText.slice(0, 400))
console.log('VISIBLE:', txt.replace(/\n+/g, ' | ').slice(0, 300))
console.log('ERRS:', errs.length ? errs.slice(0, 4).join(' ; ') : 'none')
await b.close()
