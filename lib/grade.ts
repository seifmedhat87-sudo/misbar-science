import type { Question } from './content'

const TASHKEEL = /[\u0617-\u061A\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g

export function normalize(text: string | null | undefined) {
  if (!text) return ''
  return text
    .toString()
    .replace(TASHKEEL, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

/** Types the platform can mark automatically. */
export const OBJECTIVE_TYPES = new Set(['mcq', 'true_false', 'matching', 'fill_blank', 'ordering', 'calculation'])

export function isObjective(q: Question) {
  return OBJECTIVE_TYPES.has(q.type)
}

function numberIn(text: string): number | null {
  const m = text.replace(/,/g, '').match(/-?\d+(\.\d+)?/)
  if (!m) return null
  return Number(m[0])
}

export type Verdict = 'correct' | 'wrong' | 'manual'

/** Grade an objective answer. Open-ended questions return 'manual'. */
export function gradeAnswer(q: Question, response: string | null): Verdict {
  if (!response) return isObjective(q) ? 'wrong' : 'manual'
  if (!isObjective(q)) return 'manual'

  if (q.type === 'calculation') {
    const a = numberIn(q.answer)
    const b = numberIn(response)
    if (a === null || b === null) return 'wrong'
    return Math.abs(a - b) <= Math.max(0.01, Math.abs(a) * 0.02) ? 'correct' : 'wrong'
  }

  if (q.type === 'fill_blank') {
    const accepted = q.answer.split(/[،,/|]|\s+أو\s+/).map(normalize).filter(Boolean)
    const given = normalize(response)
    return accepted.some((a) => a === given || (a.length > 3 && given.includes(a))) ? 'correct' : 'wrong'
  }

  return normalize(response) === normalize(q.answer) ? 'correct' : 'wrong'
}
