import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] })
const page = await browser.newPage()
await page.setViewport({ width: 1280, height: 900 })
for (const p of ['/', '/exams/unit/', '/lessons/1-1/']) {
  await page.goto('http://127.0.0.1:8099' + p, { waitUntil: 'networkidle2' })
  const r = await page.evaluate(() => {
    const doc = document.documentElement
    const wide = []
    document.querySelectorAll('*').forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.width > window.innerWidth + 2 || rect.right > window.innerWidth + 2) {
        wide.push({ tag: el.tagName, cls: (el.className || '').toString().slice(0, 70), w: Math.round(rect.width), right: Math.round(rect.right) })
      }
    })
    return { scrollWidth: doc.scrollWidth, inner: window.innerWidth, wide: wide.slice(0, 6) }
  })
  console.log(p, JSON.stringify(r, null, 1))
}
await browser.close()
