import type {
  Component,
  ComponentStatusChange,
  Incident,
  IncidentUpdate,
  Maintenance,
  MaintenanceUpdate,
} from '@prisma/client'

import type {
  ComponentDTO,
  ComponentStatusChangeDTO,
  IncidentDTO,
  MaintenanceDTO,
} from '@/types'
import type {
  ComponentStatus,
  IncidentImpact,
  IncidentStatus,
  MaintenanceStatus,
} from './status'

type ComponentRef = Pick<Component, 'id' | 'name' | 'key'>

export function serializeComponent(c: Component): ComponentDTO {
  return {
    id: c.id,
    key: c.key,
    name: c.name,
    description: c.description,
    group: c.group,
    status: c.status as ComponentStatus,
    position: c.position,
    isVisible: c.isVisible,
    updatedAt: c.updatedAt.toISOString(),
  }
}

export function serializeIncident(
  incident: Incident & {
    updates: IncidentUpdate[]
    components: ComponentRef[]
  },
): IncidentDTO {
  return {
    id: incident.id,
    title: incident.title,
    status: incident.status as IncidentStatus,
    impact: incident.impact as IncidentImpact,
    startedAt: incident.startedAt.toISOString(),
    resolvedAt: incident.resolvedAt?.toISOString() ?? null,
    createdAt: incident.createdAt.toISOString(),
    updatedAt: incident.updatedAt.toISOString(),
    components: incident.components.map((c) => ({
      id: c.id,
      name: c.name,
      key: c.key,
    })),
    updates: incident.updates
      .slice()
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((u) => ({
        id: u.id,
        status: u.status as IncidentStatus,
        body: u.body,
        actor: u.actor,
        createdAt: u.createdAt.toISOString(),
      })),
  }
}

export function serializeMaintenance(
  m: Maintenance & {
    updates: MaintenanceUpdate[]
    components: ComponentRef[]
  },
): MaintenanceDTO {
  return {
    id: m.id,
    title: m.title,
    description: m.description,
    status: m.status as MaintenanceStatus,
    scheduledStart: m.scheduledStart.toISOString(),
    scheduledEnd: m.scheduledEnd.toISOString(),
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
    components: m.components.map((c) => ({ id: c.id, name: c.name, key: c.key })),
    updates: m.updates
      .slice()
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .map((u) => ({
        id: u.id,
        status: u.status as MaintenanceStatus,
        body: u.body,
        actor: u.actor,
        createdAt: u.createdAt.toISOString(),
      })),
  }
}

export function serializeStatusChange(
  change: ComponentStatusChange & { component: Pick<Component, 'name'> },
): ComponentStatusChangeDTO {
  return {
    id: change.id,
    componentId: change.componentId,
    componentName: change.component.name,
    fromStatus: change.fromStatus as ComponentStatus | null,
    toStatus: change.toStatus as ComponentStatus,
    note: change.note,
    actor: change.actor,
    createdAt: change.createdAt.toISOString(),
  }
}
