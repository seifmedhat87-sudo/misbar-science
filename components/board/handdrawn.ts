/** Tiny seeded RNG so a stroke wobbles the same way on every render. */
function makeRng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const n = (v: number) => Math.round(v * 100) / 100

function polyline(points: [number, number][], close = false) {
  if (!points.length) return ''
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${n(p[0])} ${n(p[1])}`).join(' ')
  return close ? `${d} Z` : d
}

/** A slightly wobbly straight stroke. */
export function roughLine(x1: number, y1: number, x2: number, y2: number, seed = 1, amp = 1.5, steps = 9) {
  const rand = makeRng(seed)
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len
  const pts: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const bow = Math.sin(t * Math.PI) * (rand() - 0.5) * amp * 1.6
    const jitter = (rand() - 0.5) * amp
    pts.push([x1 + dx * t + nx * (bow + jitter), y1 + dy * t + ny * (bow + jitter)])
  }
  return polyline(pts)
}

export function roughCircle(cx: number, cy: number, r: number, seed = 2, amp = 1.6) {
  const rand = makeRng(seed)
  const pts: [number, number][] = []
  const start = -0.22
  const end = Math.PI * 2 + 0.18
  const steps = 34
  for (let i = 0; i <= steps; i++) {
    const t = start + ((end - start) * i) / steps
    const wobble = 1 + (rand() - 0.5) * (amp / r) * 2.2
    const rr = r * wobble
    pts.push([cx + Math.cos(t) * rr, cy + Math.sin(t) * rr * 0.96])
  }
  return polyline(pts)
}

export function roughRect(x: number, y: number, w: number, h: number, seed = 3, amp = 1.4) {
  const rand = makeRng(seed)
  const seg = (ax: number, ay: number, bx: number, by: number, s: number) => {
    const pts: [number, number][] = []
    const dx = bx - ax
    const dy = by - ay
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    for (let i = 0; i <= 7; i++) {
      const t = i / 7
      const j = (rand() - 0.5) * amp
      pts.push([ax + dx * t + nx * j, ay + dy * t + ny * j])
    }
    return pts
  }
  const pts = [
    ...seg(x, y, x + w, y, 0),
    ...seg(x + w, y, x + w, y + h, 0),
    ...seg(x + w, y + h, x, y + h, 0),
    ...seg(x, y + h, x, y, 0),
  ]
  return polyline(pts, true)
}

export function roughArrow(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed = 5,
  amp = 1.4,
): { shaft: string; head: string } {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const headLen = 16
  const a1 = angle + Math.PI - 0.42
  const a2 = angle + Math.PI + 0.42
  return {
    shaft: roughLine(x1, y1, x2, y2, seed, amp),
    head:
      roughLine(x2, y2, x2 + Math.cos(a1) * headLen, y2 + Math.sin(a1) * headLen, seed + 1, amp) +
      ' ' +
      roughLine(x2, y2, x2 + Math.cos(a2) * headLen, y2 + Math.sin(a2) * headLen, seed + 2, amp),
  }
}

/** Parse the "common mistake vs correct" text pattern some board events carry. */
export function parsePair(text: string): { wrong?: string; right?: string; why?: string } | null {
  if (!text || !text.includes('wrong')) return null
  const pick = (key: string) => {
    const m = text.match(new RegExp(`'${key}':\\s*'([\\s\\S]*?)'(?=\\s*,\\s*'|\\s*\\})`))
    return m ? m[1].trim() : undefined
  }
  const wrong = pick('wrong')
  const right = pick('right')
  if (!wrong && !right) return null
  return { wrong, right, why: pick('why') }
}
