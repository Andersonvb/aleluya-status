import Link from 'next/link'

import { PublicHeader } from '@/components/brand'
import { Alert } from '@/components/ui/alert'
import { ComponentList } from '@/components/status/component-list'
import { IncidentCard } from '@/components/status/incident-card'
import { MaintenanceCard } from '@/components/status/maintenance-card'
import { SystemBanner } from '@/components/status/system-banner'
import { getPublicStatus } from '@/lib/services'

// Siempre datos frescos (el estado cambia en tiempo real desde el admin).
export const dynamic = 'force-dynamic'

export default async function StatusPage() {
  const data = await getPublicStatus()

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        <div className="flex flex-col gap-8">
          <SystemBanner
            status={data.systemStatus}
            lastUpdatedAt={data.lastUpdatedAt}
          />

          {/* Incidentes activos: lo más importante, arriba */}
          {data.activeIncidents.length > 0 ? (
            <section className="flex flex-col gap-3">
              <h2 className="h5 text-gray-600">Incidentes activos</h2>
              {data.activeIncidents.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} defaultOpen />
              ))}
            </section>
          ) : null}

          {/* Mantenimientos en curso */}
          {data.activeMaintenances.length > 0 ? (
            <section className="flex flex-col gap-3">
              <h2 className="h5 text-gray-600">Mantenimientos en curso</h2>
              {data.activeMaintenances.map((m) => (
                <MaintenanceCard key={m.id} maintenance={m} />
              ))}
            </section>
          ) : null}

          {/* Estado por componente */}
          <section>
            <ComponentList groups={data.groups} />
          </section>

          {/* Mantenimientos programados */}
          {data.upcomingMaintenances.length > 0 ? (
            <section className="flex flex-col gap-3">
              <h2 className="h5 text-gray-600">Mantenimientos programados</h2>
              {data.upcomingMaintenances.map((m) => (
                <MaintenanceCard key={m.id} maintenance={m} />
              ))}
            </section>
          ) : null}

          {/* Historial reciente de incidentes */}
          <section className="flex flex-col gap-3">
            <h2 className="h5 text-gray-600">Historial reciente</h2>
            {data.recentIncidents.length > 0 ? (
              data.recentIncidents.map((incident) => (
                <IncidentCard key={incident.id} incident={incident} />
              ))
            ) : (
              <Alert severity="success">
                <p className="lead2">Sin incidentes recientes</p>
                <p className="body2">
                  No se han reportado incidentes en los últimos días.
                </p>
              </Alert>
            )}
          </section>
        </div>
      </main>

      <footer className="border-t border-gray-200 py-6">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-1 px-4 text-center">
          <p className="small text-gray-400">
            © {new Date().getFullYear()} Aleluya · Estado del sistema
          </p>
          <Link href="/admin/status" className="small text-primary-600 hover:underline">
            Acceso administradores
          </Link>
        </div>
      </footer>
    </div>
  )
}
