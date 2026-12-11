import * as React from 'react'
import { cn } from '@/lib/utils'

export function Progress({
  value,
  className,
  tone = 'primary',
  height = 6,
}: {
  value: number
  className?: string
  tone?: 'primary' | 'accent' | 'ok' | 'muted'
  height?: number
}) {
  const color =
    tone === 'accent' ? 'bg-accent' : tone === 'ok' ? 'bg-ok' : tone === 'muted' ? 'bg-border-strong' : 'bg-primary'
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className={cn('w-full overflow-hidden rounded-full bg-muted', className)}
      style={{ height }}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-700 ease-out', color)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}
