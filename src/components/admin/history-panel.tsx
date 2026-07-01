'use client'

import { useQuery } from '@tanstack/react-query'
import { ArrowRight } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { StatusPill } from '@/components/status/status-indicator'
import { api } from '@/lib/client'
import { COMPONENT_STATUS_META } from '@/lib/status'
import { formatDateTime } from '@/lib/utils'
import type { ComponentStatusChangeDTO } from '@/types'

export function HistoryPanel() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'history'],
    queryFn: () => api.get<ComponentStatusChangeDTO[]>('/api/history'),
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    )
  }

  if (!data || data.length === 0) {
    return <p className="body2 text-gray-400">Aún no hay cambios de estado registrados.</p>
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="h5 text-gray-600">Historial de cambios</h2>
      <Card className="divide-y divide-gray-100 overflow-hidden">
        {data.map((change) => {
          const to = COMPONENT_STATUS_META[change.toStatus]
          const from = change.fromStatus
            ? COMPONENT_STATUS_META[change.fromStatus]
            : null
          return (
            <div key={change.id} className="flex flex-col gap-1 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="lead2 text-gray-600">{change.componentName}</span>
                <div className="flex items-center gap-1.5">
                  {from ? (
                    <>
                      <StatusPill intent={from.intent} label={from.label} />
                      <ArrowRight size={14} className="text-gray-300" />
                    </>
                  ) : null}
                  <StatusPill intent={to.intent} label={to.label} />
                </div>
              </div>
              {change.note ? (
                <p className="body2 text-gray-500">{change.note}</p>
              ) : null}
              <p className="small text-gray-300">
                {formatDateTime(change.createdAt)}
                {change.actor ? ` · ${change.actor}` : ''}
              </p>
            </div>
          )
        })}
      </Card>
    </div>
  )
}
