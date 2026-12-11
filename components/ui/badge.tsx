import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold leading-5',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-muted text-[#3b4a46]',
        outline: 'border-border bg-transparent text-muted-foreground',
        primary: 'border-transparent bg-primary-soft text-primary',
        accent: 'border-transparent bg-accent-soft text-accent',
        ok: 'border-transparent bg-[#e6f2ec] text-ok',
        err: 'border-transparent bg-[#fbeae6] text-err',
        gold: 'border-transparent bg-[#f8efd9] text-[#8a6416]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { badgeVariants }
