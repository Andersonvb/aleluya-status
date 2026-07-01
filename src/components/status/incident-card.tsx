import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import {
  INCIDENT_IMPACT_META,
  INCIDENT_STATUS_META,
} from '@/lib/status'
import { cn, formatDateTime, formatRelative } from '@/lib/utils'
import type { IncidentDTO } from '@/types'
import { INTENT_DOT_BG } from './status-indicator'

/** Tarjeta de incidente con su línea de tiempo de actualizaciones. */
export function IncidentCard({
  incident,
  defaultOpen = false,
}: {
  incident: IncidentDTO
  defaultOpen?: boolean
}) {
  const statusMeta = INCIDENT_STATUS_META[incident.status]
  const impactMeta = INCIDENT_IMPACT_META[incident.impact]

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge intent={statusMeta.intent} size="small">
            {statusMeta.label}
          </Badge>
          <Badge intent={impactMeta.intent} size="small">
            {impactMeta.label}
          </Badge>
          {incident.components.map((c) => (
            <span key={c.id} className="small rounded-full bg-gray-100 px-2 py-0.5 text-gray-500">
              {c.name}
            </span>
          ))}
        </div>
        <h3 className="h6 text-gray-600">{incident.title}</h3>
        <p className="small text-gray-400">
          Inició {formatRelative(incident.startedAt)}
          {incident.resolvedAt
            ? ` · Resuelto ${formatRelative(incident.resolvedAt)}`
            : ''}
        </p>
      </div>

      <ol className="flex flex-col gap-4 px-5 py-4">
        {incident.updates.map((update, index) => {
          const meta = INCIDENT_STATUS_META[update.status]
          return (
            <li key={update.id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    'mt-1 size-2.5 shrink-0 rounded-full',
                    INTENT_DOT_BG[meta.intent],
                  )}
                />
                {index < incident.updates.length - 1 ? (
                  <span className="mt-1 w-px flex-1 bg-gray-200" />
                ) : null}
              </div>
              <div className="flex-1 pb-1">
                <p className="lead2 text-gray-600">{meta.label}</p>
                <p className="body2 mt-0.5 text-gray-500">{update.body}</p>
                <p className="small mt-1 text-gray-300">
                  {formatDateTime(update.createdAt)}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
