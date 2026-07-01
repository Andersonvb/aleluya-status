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
import { MAINTENANCE_STATUSES, MAINTENANCE_STATUS_META } from '@/lib/status'
import { formatDateTime } from '@/lib/utils'
import type { MaintenanceDTO } from '@/types'
import { ComponentPicker } from './component-picker'

function useMaintenances() {
  return useQuery({
    queryKey: ['admin', 'maintenances'],
    queryFn: () => api.get<MaintenanceDTO[]>('/api/maintenances'),
  })
}

/** Convierte un valor <input type="datetime-local"> a ISO (UTC). */
function toIso(local: string): string {
  return new Date(local).toISOString()
}

export function MaintenancesPanel() {
  const { data, isLoading } = useMaintenances()
  const [creating, setCreating] = useState(false)
  const [updateTarget, setUpdateTarget] = useState<MaintenanceDTO | null>(null)

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="h5 text-gray-600">Mantenimientos</h2>
        <Button size="small" startIcon={<Plus size={16} />} onClick={() => setCreating(true)}>
          Programar mantenimiento
        </Button>
      </div>

      {data && data.length > 0 ? (
        data.map((m) => {
          const meta = MAINTENANCE_STATUS_META[m.status]
          return (
            <Card key={m.id} className="flex items-start justify-between gap-3 p-4">
              <div className="min-w-0">
                <Badge intent={meta.intent} size="small">
                  {meta.label}
                </Badge>
                <p className="lead2 mt-1 text-gray-600">{m.title}</p>
                <p className="small mt-1 text-gray-400">
                  {formatDateTime(m.scheduledStart)} — {formatDateTime(m.scheduledEnd)}
                </p>
              </div>
              <Button size="small" variant="outlined" onClick={() => setUpdateTarget(m)}>
                Actualizar
              </Button>
            </Card>
          )
        })
      ) : (
        <p className="body2 text-gray-400">No hay mantenimientos programados.</p>
      )}

      {creating ? <CreateMaintenanceModal onClose={() => setCreating(false)} /> : null}
      {updateTarget ? (
        <UpdateMaintenanceModal
          maintenance={updateTarget}
          onClose={() => setUpdateTarget(null)}
        />
      ) : null}
    </div>
  )
}

function CreateMaintenanceModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient()
  const [form, setForm] = useState({
    title: '',
    description: '',
    scheduledStart: '',
    scheduledEnd: '',
    componentIds: [] as string[],
  })

  const mutation = useMutation({
    mutationFn: () =>
      api.post('/api/maintenances', {
        title: form.title,
        description: form.description || null,
        status: 'scheduled',
        scheduledStart: toIso(form.scheduledStart),
        scheduledEnd: toIso(form.scheduledEnd),
        componentIds: form.componentIds,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'maintenances'] })
      toast.success('Mantenimiento programado')
      onClose()
    },
    onError: (e: Error) => toast.error(e.message || 'No se pudo programar'),
  })

  const valid =
    form.title && form.scheduledStart && form.scheduledEnd

  return (
    <Modal isOpen onClose={onClose} title="Programar mantenimiento" size="lg">
      <div className="flex flex-col gap-4">
        <Field label="Título" htmlFor="mtitle">
          <Input
            id="mtitle"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </Field>
        <Field label="Descripción" htmlFor="mdesc">
          <Textarea
            id="mdesc"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </Field>
        <div className="flex gap-3">
          <Field label="Inicio" htmlFor="mstart">
            <Input
              id="mstart"
              type="datetime-local"
              value={form.scheduledStart}
              onChange={(e) => setForm({ ...form, scheduledStart: e.target.value })}
            />
          </Field>
          <Field label="Fin" htmlFor="mend">
            <Input
              id="mend"
              type="datetime-local"
              value={form.scheduledEnd}
              onChange={(e) => setForm({ ...form, scheduledEnd: e.target.value })}
            />
          </Field>
        </div>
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
          <Button
            isPending={mutation.isPending}
            disabled={!valid}
            onClick={() => mutation.mutate()}
          >
            Programar
          </Button>
        </div>
      </div>
    </Modal>
  )
}

function UpdateMaintenanceModal({
  maintenance,
  onClose,
}: {
  maintenance: MaintenanceDTO
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [status, setStatus] = useState(maintenance.status)
  const [body, setBody] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      api.post(`/api/maintenances/${maintenance.id}/updates`, { status, body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'maintenances'] })
      toast.success('Mantenimiento actualizado')
      onClose()
    },
    onError: (e: Error) => toast.error(e.message || 'No se pudo actualizar'),
  })

  return (
    <Modal isOpen onClose={onClose} title={maintenance.title} size="lg">
      <div className="flex flex-col gap-4">
        <Field label="Estado" htmlFor="mstatus">
          <Select
            id="mstatus"
            value={status}
            onChange={(e) => setStatus(e.target.value as MaintenanceDTO['status'])}
          >
            {MAINTENANCE_STATUSES.map((s) => (
              <option key={s} value={s}>
                {MAINTENANCE_STATUS_META[s].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Mensaje" htmlFor="mbody">
          <Textarea
            id="mbody"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Ej: Iniciamos la ventana de mantenimiento."
          />
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button isPending={mutation.isPending} onClick={() => mutation.mutate()}>
            Publicar
          </Button>
        </div>
      </div>
    </Modal>
  )
}
