import { notFound, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeIncident } from '@/lib/serializers'
import { addIncidentUpdateSchema } from '@/lib/validation'

const include = {
  updates: true,
  components: { select: { id: true, name: true, key: true } },
} as const

type Params = { params: Promise<{ id: string }> }

/**
 * POST /api/incidents/[id]/updates — publicar una actualización (admin).
 * Actualiza el estado del incidente; si pasa a "resolved" fija resolvedAt.
 * Sirve tanto para actualizar como para resolver el incidente.
 */
export async function POST(request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const parsed = await parseBody(request, addIncidentUpdateSchema)
  if ('response' in parsed) return parsed.response

  const incident = await prisma.incident.findUnique({ where: { id } })
  if (!incident) return notFound('Incidente')

  const { status, body } = parsed.data
  const resolving = status === 'resolved'

  const updated = await prisma.incident.update({
    where: { id },
    data: {
      status,
      resolvedAt: resolving
        ? (incident.resolvedAt ?? new Date())
        : null,
      updates: { create: { status, body, actor: auth.session.email } },
    },
    include,
  })
  return ok(serializeIncident(updated))
}
