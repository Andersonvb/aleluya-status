import { notFound, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeComponent } from '@/lib/serializers'
import { updateComponentSchema } from '@/lib/validation'

type Params = { params: Promise<{ id: string }> }

// PATCH /api/components/[id] — editar metadatos del componente (admin).
export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const parsed = await parseBody(request, updateComponentSchema)
  if ('response' in parsed) return parsed.response

  const exists = await prisma.component.findUnique({ where: { id } })
  if (!exists) return notFound('Componente')

  const component = await prisma.component.update({
    where: { id },
    data: parsed.data,
  })
  return ok(serializeComponent(component))
}

// DELETE /api/components/[id] — eliminar componente (admin).
export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const { id } = await params
  const exists = await prisma.component.findUnique({ where: { id } })
  if (!exists) return notFound('Componente')

  await prisma.component.delete({ where: { id } })
  return ok({ success: true })
}
