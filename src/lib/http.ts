import { NextResponse } from 'next/server'
import { z, ZodError, type ZodTypeAny } from 'zod'

import { getSession, type Session } from './auth'

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init)
}

export function created<T>(data: T) {
  return NextResponse.json(data, { status: 201 })
}

export function error(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status })
}

export function unauthorized() {
  return error('No autenticado', 401)
}

export function notFound(resource = 'Recurso') {
  return error(`${resource} no encontrado`, 404)
}

/** Verifica sesión admin; devuelve la sesión o una respuesta 401 ya lista. */
export async function requireAdmin(): Promise<
  { session: Session } | { response: NextResponse }
> {
  const session = await getSession()
  if (!session) return { response: unauthorized() }
  return { session }
}

/** Parsea y valida un body JSON con Zod. Devuelve data (tipo de salida) o 422. */
export async function parseBody<S extends ZodTypeAny>(
  request: Request,
  schema: S,
): Promise<{ data: z.infer<S> } | { response: NextResponse }> {
  let json: unknown
  try {
    json = await request.json()
  } catch {
    return { response: error('JSON inválido', 400) }
  }

  try {
    return { data: schema.parse(json) as z.infer<S> }
  } catch (err) {
    if (err instanceof ZodError) {
      return {
        response: error('Datos inválidos', 422, err.flatten().fieldErrors),
      }
    }
    throw err
  }
}
