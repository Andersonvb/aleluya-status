import type { ReactNode } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

import type { Intent } from '@/lib/status'

/** Réplica del Badge de @aleluya/ui (bg-{intent}-100 / text-{intent}-600). */
export const badgeStyles = tv({
  base: 'inline-flex items-center justify-center gap-1 rounded-full font-sora font-medium',
  variants: {
    intent: {
      success: 'bg-success-100 text-success-600',
      info: 'bg-info-100 text-info-600',
      warning: 'bg-warning-100 text-warning-600',
      error: 'bg-error-100 text-error-600',
      neutral: 'bg-gray-100 text-gray-500',
    },
    size: {
      small: 'lead2 h-3 px-2 text-xs',
      medium: 'lead2 h-4 px-2',
      large: 'lead1 h-5 px-3',
    },
  },
  defaultVariants: { intent: 'success', size: 'medium' },
})

export interface BadgeProps extends VariantProps<typeof badgeStyles> {
  children: ReactNode
  className?: string
  intent?: Intent
}

export function Badge({ intent, size, className, children }: BadgeProps) {
  return <span className={badgeStyles({ intent, size, className })}>{children}</span>
}
