import { Card } from '@/components/ui/card'
import { COMPONENT_STATUS_META } from '@/lib/status'
import type { ComponentGroupDTO } from '@/types'
import { StatusPill } from './status-indicator'

/** Lista de componentes agrupada por categoría, cada uno con su estado. */
export function ComponentList({ groups }: { groups: ComponentGroupDTO[] }) {
  if (groups.length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="body2 text-gray-400">Aún no hay componentes configurados.</p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <section key={group.group}>
          <h2 className="h6 mb-2 px-1 text-gray-400 uppercase tracking-wide">
            {group.group}
          </h2>
          <Card className="divide-y divide-gray-100 overflow-hidden">
            {group.components.map((component) => {
              const meta = COMPONENT_STATUS_META[component.status]
              return (
                <div
                  key={component.id}
                  className="flex items-center justify-between gap-4 px-4 py-3.5 tablet:px-5"
                >
                  <div className="min-w-0">
                    <p className="lead2 text-gray-600">{component.name}</p>
                    {component.description ? (
                      <p className="small mt-0.5 truncate text-gray-400">
                        {component.description}
                      </p>
                    ) : null}
                  </div>
                  <StatusPill
                    intent={meta.intent}
                    label={meta.label}
                    className="shrink-0"
                  />
                </div>
              )
            })}
          </Card>
        </section>
      ))}
    </div>
  )
}
