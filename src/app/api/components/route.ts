import { getSession } from '@/lib/auth'
import { created, ok, parseBody, requireAdmin } from '@/lib/http'
import { prisma } from '@/lib/prisma'
import { serializeComponent } from '@/lib/serializers'
import { createComponentSchema } from '@/lib/validation'

// GET /api/components — lista de componentes.
// Público: solo visibles. Admin autenticado: todos.
export async function GET() {
  const session = await getSession()
  const components = await prisma.component.findMany({
    where: session ? {} : { isVisible: true },
    orderBy: [{ group: 'asc' }, { position: 'asc' }, { name: 'asc' }],
  })
  return ok(components.map(serializeComponent))
}

// POST /api/components — crear componente (admin).
export async function POST(request: Request) {
  const auth = await requireAdmin()
  if ('response' in auth) return auth.response

  const parsed = await parseBody(request, createComponentSchema)
  if ('response' in parsed) return parsed.response

  const existing = await prisma.component.findUnique({
    where: { key: parsed.data.key },
  })
  if (existing) {
    return ok({ error: 'Ya existe un componente con esa clave' }, { status: 409 })
  }

  const component = await prisma.component.create({
    data: {
      key: parsed.data.key,
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      group: parsed.data.group,
      position: parsed.data.position ?? 0,
      isVisible: parsed.data.isVisible ?? true,
    },
  })
  return created(serializeComponent(component))
}
