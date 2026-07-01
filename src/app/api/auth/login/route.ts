import { authenticate, createSession } from '@/lib/auth'
import { error, ok, parseBody } from '@/lib/http'
import { loginSchema } from '@/lib/validation'

export async function POST(request: Request) {
  const parsed = await parseBody(request, loginSchema)
  if ('response' in parsed) return parsed.response

  const session = await authenticate(parsed.data.email, parsed.data.password)
  if (!session) return error('Credenciales inválidas', 401)

  await createSession(session)
  return ok({ email: session.email, name: session.name })
}
