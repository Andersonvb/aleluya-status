import { notFound, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeComponent } from '@/lib/serializers'
import { changeStatusSchema } from '@/lib/validation'

type Params = { params: Promise<{ id: string }> }

/**
 * POST /api/components/[id]/status — cambiar el estado de un componente (admin).
 * Registra el cambio en ComponentStatusChange (historial/auditoría) con el
 * actor y la nota opcional. No-op de historial si el estado no cambió.
 */
export async function POST(request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const parsed = await parseBody(request, changeStatusSchema)
  if ('response' in parsed) return parsed.response

  const component = await prisma.component.findUnique({ where: { id } })
  if (!component) return notFound('Componente')

  const { status, note } = parsed.data
  const statusChanged = component.status !== status

  const [updated] = await prisma.$transaction([
    prisma.component.update({ where: { id }, data: { status } }),
    prisma.componentStatusChange.create({
      data: {
        componentId: id,
        fromStatus: component.status,
        toStatus: status,
        note: note ?? null,
        actor: auth.session.email,
      },
    }),
  ])

  return ok({ component: serializeComponent(updated), statusChanged })
}
