import { cn } from '@/lib/utils'

export function Spinner({
  size = 24,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <svg
      className={cn('animate-spin stroke-primary-600', className)}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-label="Cargando"
      role="status"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        strokeWidth="3"
        strokeLinecap="round"
        className="opacity-20"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  )
}
