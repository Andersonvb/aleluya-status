import type { HTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

/** Card estilo Aleluya: rounded-2xl, fondo blanco, shadow-2. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-2xl bg-white shadow-2', className)}
      {...props}
    />
  )
}
