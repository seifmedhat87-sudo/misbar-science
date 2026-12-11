const BASE = process.env.NEXT_PUBLIC_BASE_PATH || ''

/** Prefix a public asset path with the deployment base path. */
export function asset(path: string) {
  if (!path) return path
  if (/^https?:\/\//.test(path)) return path
  const p = path.startsWith('/') ? path : `/${path}`
  return `${BASE}${p}`
}
