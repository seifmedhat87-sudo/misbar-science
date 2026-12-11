import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('h-9 w-9', className)} aria-hidden="true">
      <rect x="0.5" y="0.5" width="39" height="39" rx="12" fill="var(--primary)" />
      <path
        d="M9.5 25.5c3.2-6.4 6.4-6.4 9.6 0s6.4 6.4 9.6 0"
        fill="none"
        stroke="#F3FAF7"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="20" cy="12.6" r="2.5" fill="#E4B04E" />
    </svg>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[19px] font-extrabold tracking-tight text-foreground">مِسبار</span>
        {!compact && (
          <span className="mt-1 text-[11.5px] font-semibold tracking-wide text-muted-foreground">
            العلوم المتكاملة
          </span>
        )}
      </span>
    </span>
  )
}
