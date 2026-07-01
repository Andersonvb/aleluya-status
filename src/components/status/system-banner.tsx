import { AlertTriangle, CheckCircle2, Wrench, XCircle } from 'lucide-react'

import { SYSTEM_STATUS_META, type SystemStatus, type Intent } from '@/lib/status'
import { cn } from '@/lib/utils'
import { formatRelative } from '@/lib/utils'

const bannerBg: Record<Intent, string> = {
  success: 'bg-success-600',
  warning: 'bg-warning-600',
  error: 'bg-error-600',
  info: 'bg-info-600',
  neutral: 'bg-gray-500',
}

const bannerIcon = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
  info: Wrench,
  neutral: CheckCircle2,
}

/** Banner grande de estado general del sistema. */
export function SystemBanner({
  status,
  lastUpdatedAt,
}: {
  status: SystemStatus
  lastUpdatedAt: string
}) {
  const meta = SYSTEM_STATUS_META[status]
  const Icon = bannerIcon[meta.intent]

  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-2xl px-6 py-6 text-white shadow-4 tablet:flex-row tablet:items-center tablet:justify-between',
        bannerBg[meta.intent],
      )}
    >
      <div className="flex items-center gap-3">
        <Icon size={32} className="shrink-0" />
        <h1 className="h4 text-white">{meta.title}</h1>
      </div>
      <span className="body2 text-white/80">
        Actualizado {formatRelative(lastUpdatedAt)}
      </span>
    </div>
  )
}
