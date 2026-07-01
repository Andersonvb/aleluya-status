import { notFound, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeMaintenance } from '@/lib/serializers'
import { updateMaintenanceSchema } from '@/lib/validation'

const include = {
  updates: true,
  components: { select: { id: true, name: true, key: true } },
} as const

type Params = { params: Promise<{ id: string }> }

// GET /api/maintenances/[id] — detalle público.
export async function GET(_request: Request, { params }: Params) {
  const { id } = await params
  const maintenance = await prisma.maintenance.findUnique({ where: { id }, include })
  if (!maintenance) return notFound('Mantenimiento')
  return ok(serializeMaintenance(maintenance))
}

// PATCH /api/maintenances/[id] — editar mantenimiento (admin).
export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const parsed = await parseBody(request, updateMaintenanceSchema)
  if ('response' in parsed) return parsed.response

  const exists = await prisma.maintenance.findUnique({ where: { id } })
  if (!exists) return notFound('Mantenimiento')

  const { componentIds, scheduledStart, scheduledEnd, ...rest } = parsed.data
  const maintenance = await prisma.maintenance.update({
    where: { id },
    data: {
      ...rest,
      scheduledStart: scheduledStart ? new Date(scheduledStart) : undefined,
      scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : undefined,
      components: componentIds
        ? { set: componentIds.map((cid) => ({ id: cid })) }
        : undefined,
    },
    include,
  })
  return ok(serializeMaintenance(maintenance))
}
