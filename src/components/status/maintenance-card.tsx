import { Calendar } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { MAINTENANCE_STATUS_META } from '@/lib/status'
import { formatDateTime } from '@/lib/utils'
import type { MaintenanceDTO } from '@/types'

/** Tarjeta de mantenimiento programado / en curso. */
export function MaintenanceCard({ maintenance }: { maintenance: MaintenanceDTO }) {
  const meta = MAINTENANCE_STATUS_META[maintenance.status]

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-2 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge intent={meta.intent} size="small">
            {meta.label}
          </Badge>
          {maintenance.components.map((c) => (
            <span
              key={c.id}
              className="small rounded-full bg-gray-100 px-2 py-0.5 text-gray-500"
            >
              {c.name}
            </span>
          ))}
        </div>
        <h3 className="h6 text-gray-600">{maintenance.title}</h3>
        {maintenance.description ? (
          <p className="body2 text-gray-500">{maintenance.description}</p>
        ) : null}
        <p className="small flex items-center gap-1.5 text-gray-400">
          <Calendar size={14} />
          {formatDateTime(maintenance.scheduledStart)} —{' '}
          {formatDateTime(maintenance.scheduledEnd)}
        </p>
      </div>
    </Card>
  )
}
