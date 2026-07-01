import { z } from 'zod'

import {
  COMPONENT_GROUPS,
  COMPONENT_STATUSES,
  INCIDENT_IMPACTS,
  INCIDENT_STATUSES,
  MAINTENANCE_STATUSES,
} from './status'

// ─── Auth ──────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
})

// ─── Componentes ─────────────────────────────────────────────────────────────
export const createComponentSchema = z.object({
  key: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/, 'Usa minúsculas, números y guiones'),
  name: z.string().min(2).max(120),
  description: z.string().max(300).optional().nullable(),
  group: z.enum(COMPONENT_GROUPS),
  position: z.number().int().min(0).optional(),
  isVisible: z.boolean().optional(),
})

export const updateComponentSchema = createComponentSchema.partial().omit({
  key: true,
})

export const changeStatusSchema = z.object({
  status: z.enum(COMPONENT_STATUSES),
  note: z.string().max(500).optional().nullable(),
})

// ─── Incidentes ───────────────────────────────────────────────────────────────
export const createIncidentSchema = z.object({
  title: z.string().min(3).max(160),
  impact: z.enum(INCIDENT_IMPACTS).default('minor'),
  status: z.enum(INCIDENT_STATUSES).default('investigating'),
  componentIds: z.array(z.string()).default([]),
  /** Primera actualización/nota del incidente. */
  body: z.string().min(3).max(1000),
})

export const updateIncidentSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  impact: z.enum(INCIDENT_IMPACTS).optional(),
  componentIds: z.array(z.string()).optional(),
})

export const addIncidentUpdateSchema = z.object({
  status: z.enum(INCIDENT_STATUSES),
  body: z.string().min(3).max(1000),
})

// ─── Mantenimientos ─────────────────────────────────────────────────────────
export const createMaintenanceSchema = z
  .object({
    title: z.string().min(3).max(160),
    description: z.string().max(1000).optional().nullable(),
    status: z.enum(MAINTENANCE_STATUSES).default('scheduled'),
    scheduledStart: z.string().datetime({ offset: true }),
    scheduledEnd: z.string().datetime({ offset: true }),
    componentIds: z.array(z.string()).default([]),
  })
  .refine((d) => new Date(d.scheduledEnd) > new Date(d.scheduledStart), {
    message: 'La fecha de fin debe ser posterior a la de inicio',
    path: ['scheduledEnd'],
  })

export const updateMaintenanceSchema = z.object({
  title: z.string().min(3).max(160).optional(),
  description: z.string().max(1000).optional().nullable(),
  status: z.enum(MAINTENANCE_STATUSES).optional(),
  scheduledStart: z.string().datetime({ offset: true }).optional(),
  scheduledEnd: z.string().datetime({ offset: true }).optional(),
  componentIds: z.array(z.string()).optional(),
})

export const addMaintenanceUpdateSchema = z.object({
  status: z.enum(MAINTENANCE_STATUSES),
  body: z.string().min(3).max(1000),
})
