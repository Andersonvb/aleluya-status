import { ok } from '@/lib/http'
import { getPublicStatus } from '@/lib/services'

// Endpoint público consumible por integraciones / monitoreo externo.
export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await getPublicStatus()
  return ok(data)
}
