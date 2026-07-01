'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { AleluyaLogo } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, Input } from '@/components/ui/field'
import { api, ApiError } from '@/lib/client'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    try {
      await api.post('/api/auth/login', { email, password })
      toast.success('Sesión iniciada')
      router.push('/admin/status')
      router.refresh()
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'No se pudo iniciar sesión'
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm p-8">
        <div className="mb-6 flex flex-col items-center gap-2">
          <AleluyaLogo />
          <h1 className="h5 text-gray-600">Panel de estado</h1>
          <p className="body2 text-center text-gray-400">
            Acceso solo para administradores
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Email" htmlFor="email">
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tucorreo@aleluya.com"
            />
          </Field>
          <Field label="Contraseña" htmlFor="password">
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </Field>
          <Button type="submit" fullWidth isPending={pending} pendingText="Ingresando…">
            Iniciar sesión
          </Button>
        </form>
      </Card>
    </div>
  )
}
