'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ExternalLink, LogOut } from 'lucide-react'
import { toast } from 'sonner'

import { AleluyaLogo } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/client'
import type { Session } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { ComponentsPanel } from './components-panel'
import { HistoryPanel } from './history-panel'
import { IncidentsPanel } from './incidents-panel'
import { MaintenancesPanel } from './maintenances-panel'

const TABS = [
  { key: 'components', label: 'Componentes' },
  { key: 'incidents', label: 'Incidentes' },
  { key: 'maintenances', label: 'Mantenimientos' },
  { key: 'history', label: 'Historial' },
] as const

type TabKey = (typeof TABS)[number]['key']

export function AdminDashboard({ session }: { session: Session }) {
  const router = useRouter()
  const [tab, setTab] = useState<TabKey>('components')

  async function handleLogout() {
    await api.post('/api/auth/logout')
    toast.success('Sesión cerrada')
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <AleluyaLogo />
            <span className="h6 hidden text-gray-400 tablet:inline">· Admin</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/status"
              target="_blank"
              rel="noreferrer"
              className="body2 hidden items-center gap-1 text-primary-600 hover:underline tablet:inline-flex"
            >
              Ver página pública <ExternalLink size={14} />
            </a>
            <span className="body2 hidden text-gray-400 tablet:inline">
              {session.email}
            </span>
            <Button
              variant="ghost"
              size="small"
              startIcon={<LogOut size={16} />}
              onClick={handleLogout}
            >
              Salir
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6">
        <nav className="mb-6 flex gap-1 overflow-x-auto border-b border-gray-200">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'lead2 -mb-px whitespace-nowrap border-b-2 px-4 py-3 transition-colors',
                tab === t.key
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-400 hover:text-gray-600',
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === 'components' && <ComponentsPanel />}
        {tab === 'incidents' && <IncidentsPanel />}
        {tab === 'maintenances' && <MaintenancesPanel />}
        {tab === 'history' && <HistoryPanel />}
      </div>
    </div>
  )
}
