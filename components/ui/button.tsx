import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-[background,color,box-shadow,transform] duration-200 active:translate-y-px disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(14,94,84,.25),0_10px_24px_-12px_rgba(14,94,84,.55)] hover:bg-[#0b4b43]',
        secondary: 'border border-border bg-card text-foreground hover:border-border-strong hover:bg-card-2',
        ghost: 'text-foreground hover:bg-muted',
        soft: 'bg-primary-soft text-primary hover:bg-[#d8e9e4]',
        accent: 'bg-accent text-white hover:bg-[#a3552a]',
        outline: 'border border-border-strong text-foreground hover:bg-muted',
        link: 'rounded-md px-0 text-primary underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-9 px-3.5 text-[13.5px]',
        md: 'h-11 px-5 text-[15px]',
        lg: 'h-[52px] px-7 text-base',
        icon: 'h-10 w-10 p-0',
        'icon-sm': 'h-8 w-8 p-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  },
)
Button.displayName = 'Button'

export { buttonVariants }
