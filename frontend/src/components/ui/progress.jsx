import * as React from 'react'
import { cn } from '@/lib/utils'

export function Progress({ value = 0, className, barClassName }) {
  const clamped = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <div className={cn('h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90', className)}>
      <div
        className={cn(
          'h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-all duration-700 ease-out',
          barClassName
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  )
}

