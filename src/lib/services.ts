import { prisma } from './prisma'
import {
  serializeComponent,
  serializeIncident,
  serializeMaintenance,
} from './serializers'
import { COMPONENT_GROUPS, deriveSystemStatus, type ComponentStatus } from './status'
import type { ComponentGroupDTO, PublicStatusDTO } from '@/types'

const incidentInclude = {
  updates: true,
  components: { select: { id: true, name: true, key: true } },
} as const

const maintenanceInclude = {
  updates: true,
  components: { select: { id: true, name: true, key: true } },
} as const

/**
 * Construye el payload completo de la vista pública `/status`:
 * componentes agrupados, estado global derivado, incidentes activos/recientes
 * y mantenimientos activos/próximos.
 */
export async function getPublicStatus(): Promise<PublicStatusDTO> {
  const [components, activeIncidents, recentIncidents, maintenances] =
    await Promise.all([
      prisma.component.findMany({
        where: { isVisible: true },
        orderBy: [{ position: 'asc' }, { name: 'asc' }],
      }),
      prisma.incident.findMany({
        where: { status: { not: 'resolved' } },
        orderBy: { startedAt: 'desc' },
        include: incidentInclude,
      }),
      prisma.incident.findMany({
        where: { status: 'resolved' },
        orderBy: { resolvedAt: 'desc' },
        take: 10,
        include: incidentInclude,
      }),
      prisma.maintenance.findMany({
        where: { status: { not: 'completed' } },
        orderBy: { scheduledStart: 'asc' },
        include: maintenanceInclude,
      }),
    ])

  // Agrupar componentes respetando el orden canónico de COMPONENT_GROUPS.
  const groupMap = new Map<string, ComponentGroupDTO>()
  for (const group of COMPONENT_GROUPS) {
    groupMap.set(group, { group, components: [] })
  }
  for (const component of components) {
    if (!groupMap.has(component.group)) {
      groupMap.set(component.group, { group: component.group, components: [] })
    }
    groupMap.get(component.group)!.components.push(serializeComponent(component))
  }
  const groups = Array.from(groupMap.values()).filter(
    (g) => g.components.length > 0,
  )

  const systemStatus = deriveSystemStatus(
    components.map((c) => c.status as ComponentStatus),
  )

  const now = Date.now()
  const serializedMaintenances = maintenances.map(serializeMaintenance)
  const activeMaintenances = serializedMaintenances.filter(
    (m) => m.status === 'in_progress',
  )
  const upcomingMaintenances = serializedMaintenances.filter(
    (m) => m.status === 'scheduled' && new Date(m.scheduledStart).getTime() > now,
  )

  // "Última actualización" = el evento más reciente entre componentes e incidentes.
  const lastUpdatedCandidates = [
    ...components.map((c) => c.updatedAt.getTime()),
    ...activeIncidents.map((i) => i.updatedAt.getTime()),
  ]
  const lastUpdatedAt = lastUpdatedCandidates.length
    ? new Date(Math.max(...lastUpdatedCandidates)).toISOString()
    : new Date().toISOString()

  return {
    systemStatus,
    lastUpdatedAt,
    groups,
    activeIncidents: activeIncidents.map(serializeIncident),
    recentIncidents: recentIncidents.map(serializeIncident),
    activeMaintenances,
    upcomingMaintenances,
  }
}
