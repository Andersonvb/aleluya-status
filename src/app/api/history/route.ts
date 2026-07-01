import { ok, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeStatusChange } from '@/lib/serializers'

// GET /api/history — historial global de cambios de estado de componentes (admin).
export async function GET() {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const changes = await prisma.componentStatusChange.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { component: { select: { name: true } } },
  })
  return ok(changes.map(serializeStatusChange))
}
