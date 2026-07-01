import { notFound, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeIncident } from '@/lib/serializers'
import { updateIncidentSchema } from '@/lib/validation'

const include = {
  updates: true,
  components: { select: { id: true, name: true, key: true } },
} as const

type Params = { params: Promise<{ id: string }> }

// GET /api/incidents/[id] — detalle público.
export async function GET(_request: Request, { params }: Params) {
  const { id } = await params
  const incident = await prisma.incident.findUnique({ where: { id }, include })
  if (!incident) return notFound('Incidente')
  return ok(serializeIncident(incident))
}

// PATCH /api/incidents/[id] — editar metadatos del incidente (admin).
export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const parsed = await parseBody(request, updateIncidentSchema)
  if ('response' in parsed) return parsed.response

  const exists = await prisma.incident.findUnique({ where: { id } })
  if (!exists) return notFound('Incidente')

  const { title, impact, componentIds } = parsed.data
  const incident = await prisma.incident.update({
    where: { id },
    data: {
      title,
      impact,
      components: componentIds
        ? { set: componentIds.map((cid) => ({ id: cid })) }
        : undefined,
    },
    include,
  })
  return ok(serializeIncident(incident))
}
