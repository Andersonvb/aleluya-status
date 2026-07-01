import { ok, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeStatusChange } from '@/lib/serializers'

type Params = { params: Promise<{ id: string }> }

// GET /api/components/[id]/history — historial de cambios de estado (admin).
export async function GET(_request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const changes = await prisma.componentStatusChange.findMany({
    where: { componentId: id },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { component: { select: { name: true } } },
  })
  return ok(changes.map(serializeStatusChange))
}
