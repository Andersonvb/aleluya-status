import { notFound, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeMaintenance } from '@/lib/serializers'
import { addMaintenanceUpdateSchema } from '@/lib/validation'

const include = {
  updates: true,
  components: { select: { id: true, name: true, key: true } },
} as const

type Params = { params: Promise<{ id: string }> }

// POST /api/maintenances/[id]/updates — publicar actualización y avanzar estado (admin).
export async function POST(request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const parsed = await parseBody(request, addMaintenanceUpdateSchema)
  if ('response' in parsed) return parsed.response

  const exists = await prisma.maintenance.findUnique({ where: { id } })
  if (!exists) return notFound('Mantenimiento')

  const { status, body } = parsed.data
  const maintenance = await prisma.maintenance.update({
    where: { id },
    data: {
      status,
      updates: { create: { status, body, actor: auth.session.email } },
    },
    include,
  })
  return ok(serializeMaintenance(maintenance))
}
