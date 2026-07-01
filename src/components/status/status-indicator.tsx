import { tv } from 'tailwind-variants'

import type { Intent } from '@/lib/status'
import { cn } from '@/lib/utils'

/** Mapa estático intent → clase de color (Tailwind v4 no detecta clases dinámicas). */
export const INTENT_DOT_BG: Record<Intent, string> = {
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  error: 'bg-error-500',
  info: 'bg-info-500',
  neutral: 'bg-gray-300',
}

const dotColor = INTENT_DOT_BG

const dotSize = { small: 'size-2', medium: 'size-3', large: 'size-4' }

/**
 * Punto de estado con anillo pulsante (usa la animación pulse-indicator de
 * Aleluya) cuando el estado no es "success/operacional".
 */
export function StatusDot({
  intent,
  size = 'medium',
  pulse,
  className,
}: {
  intent: Intent
  size?: keyof typeof dotSize
  pulse?: boolean
  className?: string
}) {
  const showPulse = pulse ?? (intent !== 'success' && intent !== 'neutral')
  return (
    <span className={cn('relative inline-flex shrink-0', dotSize[size], className)}>
      {showPulse ? (
        <span
          className={cn(
            'absolute inline-flex h-full w-full rounded-full opacity-75',
            dotColor[intent],
            'motion-safe:animate-[pulse-indicator_2s_ease-out_infinite]',
          )}
        />
      ) : null}
      <span
        className={cn(
          'relative inline-flex h-full w-full rounded-full',
          dotColor[intent],
        )}
      />
    </span>
  )
}

export const statusPillStyles = tv({
  base: 'inline-flex items-center gap-2 rounded-full px-3 py-1 lead2',
  variants: {
    intent: {
      success: 'bg-success-100 text-success-600',
      warning: 'bg-warning-100 text-warning-600',
      error: 'bg-error-100 text-error-600',
      info: 'bg-info-100 text-info-600',
      neutral: 'bg-gray-100 text-gray-500',
    },
  },
})

/** Pastilla con punto + etiqueta de estado. */
export function StatusPill({
  intent,
  label,
  className,
}: {
  intent: Intent
  label: string
  className?: string
}) {
  return (
    <span className={statusPillStyles({ intent, className })}>
      <StatusDot intent={intent} size="small" />
      {label}
    </span>
  )
}
