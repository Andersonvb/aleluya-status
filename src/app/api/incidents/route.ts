import { created, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeIncident } from '@/lib/serializers'
import { createIncidentSchema } from '@/lib/validation'

const include = {
  updates: true,
  components: { select: { id: true, name: true, key: true } },
} as const

// GET /api/incidents — lista pública (opcional ?status=active|resolved).
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const filter = searchParams.get('status')

  const where =
    filter === 'active'
      ? { status: { not: 'resolved' } }
      : filter === 'resolved'
        ? { status: 'resolved' }
        : {}

  const incidents = await prisma.incident.findMany({
    where,
    orderBy: { startedAt: 'desc' },
    take: 50,
    include,
  })
  return ok(incidents.map(serializeIncident))
}

// POST /api/incidents — crear incidente con su primera actualización (admin).
export async function POST(request: Request) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const parsed = await parseBody(request, createIncidentSchema)
  if ('response' in parsed) return parsed.response

  const { title, impact, status, componentIds, body } = parsed.data

  const incident = await prisma.incident.create({
    data: {
      title,
      impact,
      status,
      components: componentIds.length
        ? { connect: componentIds.map((id) => ({ id })) }
        : undefined,
      updates: {
        create: { status, body, actor: auth.session.email },
      },
    },
    include,
  })
  return created(serializeIncident(incident))
}
