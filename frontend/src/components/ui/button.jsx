import * as React from 'react'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/40 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/20 hover:from-violet-500 hover:to-blue-500 hover:shadow-violet-500/35',
        secondary:
          'border border-slate-700/70 bg-slate-900/80 text-slate-200 hover:border-slate-600 hover:bg-slate-800/90',
        ghost: 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
        danger:
          'border border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25',
        outline:
          'border border-violet-500/40 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 px-3 text-xs rounded-lg',
        lg: 'h-12 px-6 text-base font-semibold',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(buttonVariants({ variant, size, className }))}
    {...props}
  />
))
Button.displayName = 'Button'

export { Button, buttonVariants }

