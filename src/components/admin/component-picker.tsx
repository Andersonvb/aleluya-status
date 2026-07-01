'use client'

import { useQuery } from '@tanstack/react-query'

import { api } from '@/lib/client'
import { cn } from '@/lib/utils'
import type { ComponentDTO } from '@/types'

/** Selector múltiple de componentes afectados (checkbox chips). */
export function ComponentPicker({
  selected,
  onChange,
}: {
  selected: string[]
  onChange: (ids: string[]) => void
}) {
  const { data } = useQuery({
    queryKey: ['admin', 'components'],
    queryFn: () => api.get<ComponentDTO[]>('/api/components'),
  })

  function toggle(id: string) {
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id],
    )
  }

  if (!data) return null

  return (
    <div className="flex flex-wrap gap-2">
      {data.map((c) => {
        const active = selected.includes(c.id)
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => toggle(c.id)}
            className={cn(
              'small rounded-full border px-3 py-1 transition-colors',
              active
                ? 'border-primary-600 bg-primary-100 text-primary-600'
                : 'border-gray-200 text-gray-500 hover:border-gray-300',
            )}
          >
            {c.name}
          </button>
        )
      })}
    </div>
  )
}
