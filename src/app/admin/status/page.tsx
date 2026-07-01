import { redirect } from 'next/navigation'

import { AdminDashboard } from '@/components/admin/admin-dashboard'
import { getSession } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export default async function AdminStatusPage() {
  const session = await getSession()
  if (!session) redirect('/admin/login')

  return <AdminDashboard session={session} />
}
