import { created, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeMaintenance } from '@/lib/serializers'
import { createMaintenanceSchema } from '@/lib/validation'

const include = {
  updates: true,
  components: { select: { id: true, name: true, key: true } },
} as const

// GET /api/maintenances — lista pública (opcional ?status=upcoming|active|completed).
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const filter = searchParams.get('status')

  const where =
    filter === 'active'
      ? { status: 'in_progress' }
      : filter === 'upcoming'
        ? { status: 'scheduled' }
        : filter === 'completed'
          ? { status: 'completed' }
          : {}

  const maintenances = await prisma.maintenance.findMany({
    where,
    orderBy: { scheduledStart: 'desc' },
    take: 50,
    include,
  })
  return ok(maintenances.map(serializeMaintenance))
}

// POST /api/maintenances — programar mantenimiento (admin).
export async function POST(request: Request) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const parsed = await parseBody(request, createMaintenanceSchema)
  if ('response' in parsed) return parsed.response

  const { title, description, status, scheduledStart, scheduledEnd, componentIds } =
    parsed.data

  const maintenance = await prisma.maintenance.create({
    data: {
      title,
      description: description ?? null,
      status,
      scheduledStart: new Date(scheduledStart),
      scheduledEnd: new Date(scheduledEnd),
      components: componentIds.length
        ? { connect: componentIds.map((id) => ({ id })) }
        : undefined,
      updates: {
        create: {
          status,
          body: description || 'Mantenimiento programado.',
          actor: auth.session.email,
        },
      },
    },
    include,
  })
  return created(serializeMaintenance(maintenance))
}
