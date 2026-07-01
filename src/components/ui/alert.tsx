import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import { tv, type VariantProps } from 'tailwind-variants'

import type { Intent } from '@/lib/status'

/** Réplica del Alert de @aleluya/ui (border-2 + bg-alert-*). */
export const alertStyles = tv({
  base: 'flex min-h-7 w-full gap-2 rounded-lg border-2 px-3 py-2',
  variants: {
    severity: {
      success: 'bg-alert-success text-success-600 border-success-600',
      error: 'bg-alert-error text-error-600 border-error-600',
      info: 'bg-alert-info text-info-600 border-info-600',
      warning: 'bg-alert-warning text-warning-600 border-warning-600',
      neutral: 'bg-gray-100 text-gray-500 border-gray-200',
    },
  },
  defaultVariants: { severity: 'info' },
})

const icons: Record<Intent, typeof Info> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
  neutral: Info,
}

export interface AlertProps extends VariantProps<typeof alertStyles> {
  severity?: Intent
  showIcon?: boolean
  className?: string
  children: ReactNode
}

export function Alert({
  severity = 'info',
  showIcon = true,
  className,
  children,
}: AlertProps) {
  const Icon = icons[severity]
  return (
    <div className={alertStyles({ severity, className })} role="alert">
      {showIcon ? <Icon size={20} className="mt-0.5 shrink-0" /> : null}
      <div className="flex-1">{children}</div>
    </div>
  )
}
