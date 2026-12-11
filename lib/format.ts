export function pct(part: number, whole: number) {
  if (!whole) return 0
  return Math.round((part / whole) * 100)
}

export function arNum(n: number) {
  return new Intl.NumberFormat('en-US').format(n)
}

export function minutes(total: number) {
  if (total < 60) return `${total} دقيقة`
  const h = Math.floor(total / 60)
  const m = total % 60
  return m ? `${h} س و${m} د` : `${h} ساعة`
}

export function clock(seconds: number) {
  const s = Math.max(0, Math.round(seconds))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${String(r).padStart(2, '0')}`
}

export function arabicOrdinal(n: number) {
  const names = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر']
  return names[n - 1] ?? String(n)
}
