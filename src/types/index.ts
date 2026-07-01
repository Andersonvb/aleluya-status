import type {
  ComponentStatus,
  IncidentImpact,
  IncidentStatus,
  MaintenanceStatus,
  SystemStatus,
} from '@/lib/status'

// DTOs serializados (fechas como ISO strings) compartidos entre API y frontend.

export interface ComponentDTO {
  id: string
  key: string
  name: string
  description: string | null
  group: string
  status: ComponentStatus
  position: number
  isVisible: boolean
  updatedAt: string
}

export interface IncidentUpdateDTO {
  id: string
  status: IncidentStatus
  body: string
  actor: string | null
  createdAt: string
}

export interface IncidentDTO {
  id: string
  title: string
  status: IncidentStatus
  impact: IncidentImpact
  startedAt: string
  resolvedAt: string | null
  createdAt: string
  updatedAt: string
  components: Pick<ComponentDTO, 'id' | 'name' | 'key'>[]
  updates: IncidentUpdateDTO[]
}

export interface MaintenanceUpdateDTO {
  id: string
  status: MaintenanceStatus
  body: string
  actor: string | null
  createdAt: string
}

export interface MaintenanceDTO {
  id: string
  title: string
  description: string | null
  status: MaintenanceStatus
  scheduledStart: string
  scheduledEnd: string
  createdAt: string
  updatedAt: string
  components: Pick<ComponentDTO, 'id' | 'name' | 'key'>[]
  updates: MaintenanceUpdateDTO[]
}

export interface ComponentStatusChangeDTO {
  id: string
  componentId: string
  componentName: string
  fromStatus: ComponentStatus | null
  toStatus: ComponentStatus
  note: string | null
  actor: string | null
  createdAt: string
}

export interface ComponentGroupDTO {
  group: string
  components: ComponentDTO[]
}

/** Payload principal de la vista pública `/status`. */
export interface PublicStatusDTO {
  systemStatus: SystemStatus
  lastUpdatedAt: string
  groups: ComponentGroupDTO[]
  activeIncidents: IncidentDTO[]
  recentIncidents: IncidentDTO[]
  upcomingMaintenances: MaintenanceDTO[]
  activeMaintenances: MaintenanceDTO[]
}
