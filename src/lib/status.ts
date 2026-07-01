/**
 * Fuente de verdad del dominio de la status page: estados válidos, metadatos
 * visuales (colores/labels basados en los tokens de Aleluya) y lógica de
 * derivación del estado global. Reutilizado por API, vista pública y admin.
 */

// ─── Estado de componentes ────────────────────────────────────────────────────
export const COMPONENT_STATUSES = [
  'operational',
  'degraded',
  'partial_outage',
  'major_outage',
  'maintenance',
] as const

export type ComponentStatus = (typeof COMPONENT_STATUSES)[number]

/** Intent visual reutilizable (mapea a los tokens de color de Aleluya). */
export type Intent = 'success' | 'warning' | 'error' | 'info' | 'neutral'

interface StatusMeta {
  label: string
  intent: Intent
  /** Severidad para ordenar/derivar el peor estado (mayor = peor). */
  severity: number
}

export const COMPONENT_STATUS_META: Record<ComponentStatus, StatusMeta> = {
  operational: { label: 'Operacional', intent: 'success', severity: 0 },
  maintenance: { label: 'En mantenimiento', intent: 'info', severity: 1 },
  degraded: { label: 'Rendimiento degradado', intent: 'warning', severity: 2 },
  partial_outage: { label: 'Interrupción parcial', intent: 'warning', severity: 3 },
  major_outage: { label: 'Interrupción mayor', intent: 'error', severity: 4 },
}

// ─── Estado global del sistema ─────────────────────────────────────────────────
export const SYSTEM_STATUSES = [
  'operational',
  'maintenance',
  'degraded',
  'partial_outage',
  'major_outage',
] as const

export type SystemStatus = (typeof SYSTEM_STATUSES)[number]

export const SYSTEM_STATUS_META: Record<
  SystemStatus,
  { title: string; intent: Intent }
> = {
  operational: { title: 'Todos los sistemas operativos', intent: 'success' },
  maintenance: { title: 'Mantenimiento en curso', intent: 'info' },
  degraded: { title: 'Rendimiento degradado en algunos servicios', intent: 'warning' },
  partial_outage: { title: 'Interrupción parcial del servicio', intent: 'warning' },
  major_outage: { title: 'Interrupción mayor del servicio', intent: 'error' },
}

// ─── Incidentes ────────────────────────────────────────────────────────────────
export const INCIDENT_STATUSES = [
  'investigating',
  'identified',
  'monitoring',
  'resolved',
] as const

export type IncidentStatus = (typeof INCIDENT_STATUSES)[number]

export const INCIDENT_STATUS_META: Record<
  IncidentStatus,
  { label: string; intent: Intent }
> = {
  investigating: { label: 'Investigando', intent: 'error' },
  identified: { label: 'Identificado', intent: 'warning' },
  monitoring: { label: 'Monitoreando', intent: 'info' },
  resolved: { label: 'Resuelto', intent: 'success' },
}

export const INCIDENT_IMPACTS = ['none', 'minor', 'major', 'critical'] as const
export type IncidentImpact = (typeof INCIDENT_IMPACTS)[number]

export const INCIDENT_IMPACT_META: Record<
  IncidentImpact,
  { label: string; intent: Intent }
> = {
  none: { label: 'Sin impacto', intent: 'neutral' },
  minor: { label: 'Impacto menor', intent: 'warning' },
  major: { label: 'Impacto mayor', intent: 'warning' },
  critical: { label: 'Impacto crítico', intent: 'error' },
}

// ─── Mantenimientos ──────────────────────────────────────────────────────────
export const MAINTENANCE_STATUSES = [
  'scheduled',
  'in_progress',
  'completed',
] as const

export type MaintenanceStatus = (typeof MAINTENANCE_STATUSES)[number]

export const MAINTENANCE_STATUS_META: Record<
  MaintenanceStatus,
  { label: string; intent: Intent }
> = {
  scheduled: { label: 'Programado', intent: 'info' },
  in_progress: { label: 'En curso', intent: 'warning' },
  completed: { label: 'Completado', intent: 'success' },
}

// ─── Grupos de componentes (orden de despliegue en la vista pública) ───────────
export const COMPONENT_GROUPS = [
  'Plataforma',
  'Nómina',
  'Integraciones contables',
  'Aportes y seguridad social',
  'Comunicaciones',
  'Infraestructura',
] as const

export type ComponentGroup = (typeof COMPONENT_GROUPS)[number]

// ─── Derivación del estado global a partir de los componentes ──────────────────

/**
 * Deriva el estado general del sistema a partir del peor estado entre los
 * componentes visibles. Si todo está operacional pero hay mantenimientos en
 * curso, refleja "maintenance".
 */
export function deriveSystemStatus(
  componentStatuses: ComponentStatus[],
): SystemStatus {
  if (componentStatuses.length === 0) return 'operational'

  const worst = componentStatuses.reduce<ComponentStatus>((acc, current) => {
    return COMPONENT_STATUS_META[current].severity >
      COMPONENT_STATUS_META[acc].severity
      ? current
      : acc
  }, 'operational')

  // El peor estado de componente mapea 1:1 al estado del sistema.
  return worst as SystemStatus
}

// ─── Helpers de validación ─────────────────────────────────────────────────────
export function isComponentStatus(value: unknown): value is ComponentStatus {
  return (
    typeof value === 'string' &&
    COMPONENT_STATUSES.includes(value as ComponentStatus)
  )
}
