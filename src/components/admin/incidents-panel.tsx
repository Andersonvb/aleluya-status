'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, Input, Select, Textarea } from '@/components/ui/field'
import { Modal } from '@/components/ui/modal'
import { Spinner } from '@/components/ui/spinner'
import { api } from '@/lib/client'
import {
  INCIDENT_IMPACTS,
  INCIDENT_IMPACT_META,
  INCIDENT_STATUSES,
  INCIDENT_STATUS_META,
} from '@/lib/status'
import { formatRelative } from '@/lib/utils'
import type { IncidentDTO } from '@/types'
import { ComponentPicker } from './component-picker'

function useIncidents() {
  return useQuery({
    queryKey: ['admin', 'incidents'],
    queryFn: () => api.get<IncidentDTO[]>('/api/incidents'),
  })
}

export function IncidentsPanel() {
  const { data, isLoading } = useIncidents()
  const [creating, setCreating] = useState(false)
  const [updateTarget, setUpdateTarget] = useState<IncidentDTO | null>(null)

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    )
  }

  const active = data?.filter((i) => i.status !== 'resolved') ?? []
  const resolved = data?.filter((i) => i.status === 'resolved') ?? []

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="h5 text-gray-600">Incidentes</h2>
        <Button size="small" startIcon={<Plus size={16} />} onClick={() => setCreating(true)}>
          Nuevo incidente
        </Button>
      </div>

      {active.length > 0 ? (
        <>
          <h3 className="h6 text-gray-400">Activos</h3>
          {active.map((incident) => (
            <IncidentRow
              key={incident.id}
              incident={incident}
              onUpdate={() => setUpdateTarget(incident)}
            />
          ))}
        </>
      ) : (
        <p className="body2 text-gray-400">No hay incidentes activos.</p>
      )}

      {resolved.length > 0 ? (
        <>
          <h3 className="h6 mt-4 text-gray-400">Resueltos</h3>
          {resolved.map((incident) => (
            <IncidentRow
              key={incident.id}
              incident={incident}
              onUpdate={() => setUpdateTarget(incident)}
            />
          ))}
        </>
      ) : null}

      {creating ? <CreateIncidentModal onClose={() => setCreating(false)} /> : null}
      {updateTarget ? (
        <UpdateIncidentModal
          incident={updateTarget}
          onClose={() => setUpdateTarget(null)}
        />
      ) : null}
    </div>
  )
}

function IncidentRow({
  incident,
  onUpdate,
}: {
  incident: IncidentDTO
  onUpdate: () => void
}) {
  const statusMeta = INCIDENT_STATUS_META[incident.status]
  const impactMeta = INCIDENT_IMPACT_META[incident.impact]
  const latest = incident.updates[0]

  return (
    <Card className="flex flex-col gap-2 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <Badge intent={statusMeta.intent} size="small">
              {statusMeta.label}
            </Badge>
            <Badge intent={impactMeta.intent} size="small">
              {impactMeta.label}
            </Badge>
          </div>
          <p className="lead2 text-gray-600">{incident.title}</p>
          {latest ? (
            <p className="body2 mt-1 line-clamp-2 text-gray-500">{latest.body}</p>
          ) : null}
          <p className="small mt-1 text-gray-300">
            Inició {formatRelative(incident.startedAt)} ·{' '}
            {incident.updates.length} actualización(es)
          </p>
        </div>
        <Button size="small" variant="outlined" onClick={onUpdate}>
          {incident.status === 'resolved' ? 'Ver / reabrir' : 'Actualizar'}
        </Button>
      </div>
    </Card>
  )
}

function CreateIncidentModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({
    title: '',
    impact: 'minor',
    status: 'investigating',
    body: '',
    componentIds: [] as string[],
  })

  const mutation = useMutation({
    mutationFn: () => api.post('/api/incidents', form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'incidents'] })
      toast.success('Incidente creado')
      onClose()
    },
    onError: (e: Error) => toast.error(e.message || 'No se pudo crear'),
  })

  return (
    <Modal isOpen onClose={onClose} title="Nuevo incidente" size="lg">
      <div className="flex flex-col gap-4">
        <Field label="Título" htmlFor="title">
          <Input
            id="title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Ej: Errores intermitentes al generar colillas"
          />
        </Field>
        <div className="flex gap-3">
          <Field label="Estado inicial" htmlFor="status">
            <Select
              id="status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {INCIDENT_STATUSES.filter((s) => s !== 'resolved').map((s) => (
                <option key={s} value={s}>
                  {INCIDENT_STATUS_META[s].label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Impacto" htmlFor="impact">
            <Select
              id="impact"
              value={form.impact}
              onChange={(e) => setForm({ ...form, impact: e.target.value })}
            >
              {INCIDENT_IMPACTS.map((i) => (
                <option key={i} value={i}>
                  {INCIDENT_IMPACT_META[i].label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Primera actualización" htmlFor="body">
          <Textarea
            id="body"
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            placeholder="Describe qué está pasando y qué se está haciendo."
          />
        </Field>
        <Field label="Componentes afectados">
          <ComponentPicker
            selected={form.componentIds}
            onChange={(componentIds) => setForm({ ...form, componentIds })}
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button isPending={mutation.isPending} onClick={() => mutation.mutate()}>
            Crear incidente
          </Button>
        </div>
      </div>
    </Modal>
  )
}

function UpdateIncidentModal({
  incident,
  onClose,
}: {
  incident: IncidentDTO
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [status, setStatus] = useState(incident.status)
  const [body, setBody] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      api.post(`/api/incidents/${incident.id}/updates`, { status, body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'incidents'] })
      toast.success(status === 'resolved' ? 'Incidente resuelto' : 'Actualización publicada')
      onClose()
    },
    onError: (e: Error) => toast.error(e.message || 'No se pudo publicar'),
  })

  return (
    <Modal isOpen onClose={onClose} title={incident.title} size="lg">
      <div className="flex flex-col gap-4">
        <Field label="Nuevo estado" htmlFor="istatus">
          <Select
            id="istatus"
            value={status}
            onChange={(e) => setStatus(e.target.value as IncidentDTO['status'])}
          >
            {INCIDENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {INCIDENT_STATUS_META[s].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Mensaje de la actualización" htmlFor="ibody">
          <Textarea
            id="ibody"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Ej: Identificamos la causa y desplegamos un arreglo."
          />
        </Field>

        {/* Timeline existente */}
        <div className="max-h-48 overflow-y-auto rounded-lg bg-gray-100 p-3">
          <p className="small mb-2 text-gray-400">Historial del incidente</p>
          <ol className="flex flex-col gap-2">
            {incident.updates.map((u) => (
              <li key={u.id} className="body2 text-gray-500">
                <span className="lead2 text-gray-600">
                  {INCIDENT_STATUS_META[u.status].label}:
                </span>{' '}
                {u.body}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cerrar
          </Button>
          <Button
            variant={status === 'resolved' ? 'solid' : 'solid'}
            isPending={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {status === 'resolved' ? 'Resolver incidente' : 'Publicar actualización'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
