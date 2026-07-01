'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { StatusPill } from '@/components/status/status-indicator'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, Input, Select, Textarea } from '@/components/ui/field'
import { Modal } from '@/components/ui/modal'
import { Spinner } from '@/components/ui/spinner'
import { api } from '@/lib/client'
import {
  COMPONENT_GROUPS,
  COMPONENT_STATUSES,
  COMPONENT_STATUS_META,
} from '@/lib/status'
import type { ComponentDTO } from '@/types'

function useComponents() {
  return useQuery({
    queryKey: ['admin', 'components'],
    queryFn: () => api.get<ComponentDTO[]>('/api/components'),
  })
}

export function ComponentsPanel() {
  const { data, isLoading, isError } = useComponents()
  const [statusTarget, setStatusTarget] = useState<ComponentDTO | null>(null)
  const [editTarget, setEditTarget] = useState<ComponentDTO | null>(null)
  const [creating, setCreating] = useState(false)

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    )
  }
  if (isError || !data) {
    return <p className="body2 text-error-600">No se pudieron cargar los componentes.</p>
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="h5 text-gray-600">Componentes ({data.length})</h2>
        <Button size="small" startIcon={<Plus size={16} />} onClick={() => setCreating(true)}>
          Nuevo componente
        </Button>
      </div>

      <Card className="divide-y divide-gray-100 overflow-hidden">
        {data.map((component) => {
          const meta = COMPONENT_STATUS_META[component.status]
          return (
            <div
              key={component.id}
              className="flex flex-col gap-3 px-4 py-3 tablet:flex-row tablet:items-center tablet:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="lead2 text-gray-600">{component.name}</p>
                  {!component.isVisible ? (
                    <span className="small rounded bg-gray-100 px-1.5 text-gray-400">
                      oculto
                    </span>
                  ) : null}
                </div>
                <p className="small text-gray-400">
                  {component.group} · {component.key}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill intent={meta.intent} label={meta.label} />
                <Button size="small" variant="outlined" onClick={() => setStatusTarget(component)}>
                  Cambiar estado
                </Button>
                <VisibilityButton component={component} />
                <IconAction title="Editar" onClick={() => setEditTarget(component)}>
                  <Pencil size={16} />
                </IconAction>
                <DeleteButton component={component} />
              </div>
            </div>
          )
        })}
      </Card>

      {statusTarget ? (
        <ChangeStatusModal
          component={statusTarget}
          onClose={() => setStatusTarget(null)}
        />
      ) : null}
      {creating ? <ComponentFormModal onClose={() => setCreating(false)} /> : null}
      {editTarget ? (
        <ComponentFormModal component={editTarget} onClose={() => setEditTarget(null)} />
      ) : null}
    </div>
  )
}

function IconAction({
  title,
  onClick,
  children,
}: {
  title: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      title={title}
      onClick={onClick}
      className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
    >
      {children}
    </button>
  )
}

function VisibilityButton({ component }: { component: ComponentDTO }) {
  const qc = useQueryClient()
  const mutation = useMutation({
    mutationFn: () =>
      api.patch(`/api/components/${component.id}`, {
        isVisible: !component.isVisible,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'components'] })
      toast.success(component.isVisible ? 'Componente oculto' : 'Componente visible')
    },
    onError: () => toast.error('No se pudo actualizar la visibilidad'),
  })
  return (
    <IconAction
      title={component.isVisible ? 'Ocultar' : 'Mostrar'}
      onClick={() => mutation.mutate()}
    >
      {component.isVisible ? <Eye size={16} /> : <EyeOff size={16} />}
    </IconAction>
  )
}

function DeleteButton({ component }: { component: ComponentDTO }) {
  const qc = useQueryClient()
  const [confirming, setConfirming] = useState(false)
  const mutation = useMutation({
    mutationFn: () => api.delete(`/api/components/${component.id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'components'] })
      toast.success('Componente eliminado')
      setConfirming(false)
    },
    onError: () => toast.error('No se pudo eliminar'),
  })
  return (
    <>
      <IconAction title="Eliminar" onClick={() => setConfirming(true)}>
        <Trash2 size={16} />
      </IconAction>
      <Modal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        title="Eliminar componente"
        size="sm"
      >
        <p className="body2 mb-6 text-gray-500">
          ¿Seguro que quieres eliminar <strong>{component.name}</strong>? Esta acción
          no se puede deshacer.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirming(false)}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            isPending={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            Eliminar
          </Button>
        </div>
      </Modal>
    </>
  )
}

function ChangeStatusModal({
  component,
  onClose,
}: {
  component: ComponentDTO
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [status, setStatus] = useState(component.status)
  const [note, setNote] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      api.post(`/api/components/${component.id}/status`, { status, note: note || null }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'components'] })
      qc.invalidateQueries({ queryKey: ['admin', 'history'] })
      toast.success('Estado actualizado')
      onClose()
    },
    onError: () => toast.error('No se pudo cambiar el estado'),
  })

  const changed = status !== component.status

  return (
    <Modal isOpen onClose={onClose} title={`Estado: ${component.name}`}>
      <div className="flex flex-col gap-4">
        <Field label="Nuevo estado" htmlFor="status">
          <Select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ComponentDTO['status'])}
          >
            {COMPONENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {COMPONENT_STATUS_META[s].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Nota (opcional)"
          htmlFor="note"
          hint="Se guarda en el historial de cambios."
        >
          <Textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej: degradación por alta latencia en la DIAN."
          />
        </Field>
        {!changed ? (
          <p className="small text-gray-400">
            El estado seleccionado es el mismo actual.
          </p>
        ) : null}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button isPending={mutation.isPending} onClick={() => mutation.mutate()}>
            Guardar cambio
          </Button>
        </div>
      </div>
    </Modal>
  )
}

function ComponentFormModal({
  component,
  onClose,
}: {
  component?: ComponentDTO
  onClose: () => void
}) {
  const qc = useQueryClient()
  const isEdit = Boolean(component)
  const [form, setForm] = useState({
    key: component?.key ?? '',
    name: component?.name ?? '',
    description: component?.description ?? '',
    group: component?.group ?? COMPONENT_GROUPS[0],
    position: component?.position ?? 0,
  })

  const mutation = useMutation({
    mutationFn: () => {
      const body = {
        name: form.name,
        description: form.description || null,
        group: form.group,
        position: Number(form.position),
      }
      return isEdit
        ? api.patch(`/api/components/${component!.id}`, body)
        : api.post('/api/components', { ...body, key: form.key })
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'components'] })
      toast.success(isEdit ? 'Componente actualizado' : 'Componente creado')
      onClose()
    },
    onError: (e: Error) => toast.error(e.message || 'No se pudo guardar'),
  })

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={isEdit ? 'Editar componente' : 'Nuevo componente'}
    >
      <div className="flex flex-col gap-4">
        {!isEdit ? (
          <Field label="Clave (slug)" htmlFor="key" hint="minúsculas, números y guiones">
            <Input
              id="key"
              value={form.key}
              onChange={(e) => setForm({ ...form, key: e.target.value })}
              placeholder="electronic-payroll"
            />
          </Field>
        ) : null}
        <Field label="Nombre" htmlFor="name">
          <Input
            id="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </Field>
        <Field label="Descripción" htmlFor="description">
          <Textarea
            id="description"
            value={form.description ?? ''}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </Field>
        <div className="flex gap-3">
          <Field label="Grupo" htmlFor="group">
            <Select
              id="group"
              value={form.group}
              onChange={(e) => setForm({ ...form, group: e.target.value })}
            >
              {COMPONENT_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Orden" htmlFor="position">
            <Input
              id="position"
              type="number"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: Number(e.target.value) })}
            />
          </Field>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button isPending={mutation.isPending} onClick={() => mutation.mutate()}>
            {isEdit ? 'Guardar' : 'Crear'}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
