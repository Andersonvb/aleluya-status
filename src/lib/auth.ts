import 'server-only'
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'

import { prisma } from './prisma'

/**
 * Autenticación del panel admin.
 *
 * Estrategia actual (local): usuario admin en la BD, contraseña con scrypt,
 * sesión en cookie httpOnly firmada con HMAC. Sin dependencias nativas.
 *
 * TODO(prod): cuando USE_ALELUYA_AUTH="true", `authenticate()` delega en
 * `verifyAleluyaAdmin()` para validar el token contra el API de Aleluya
 * (rol `superadmin` de OrganizerAccess). Ver más abajo.
 */

export const SESSION_COOKIE = 'aleluya_status_session'
const SESSION_TTL_SECONDS = 60 * 60 * 8 // 8 horas

export interface Session {
  email: string
  name: string | null
}

function getSecret(): string {
  const secret = process.env.SESSION_SECRET
  if (!secret || secret.length < 16) {
    throw new Error(
      'SESSION_SECRET no está configurado o es demasiado corto (mín. 16 chars).',
    )
  }
  return secret
}

// ─── Hash de contraseñas (scrypt) ──────────────────────────────────────────────
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':')
  if (!salt || !hash) return false
  const derived = scryptSync(password, salt, 64)
  const hashBuf = Buffer.from(hash, 'hex')
  return (
    hashBuf.length === derived.length && timingSafeEqual(hashBuf, derived)
  )
}

// ─── Firma/verificación del token de sesión ────────────────────────────────────
function sign(payload: string): string {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url')
}

function createToken(session: Session): string {
  const body = {
    email: session.email,
    name: session.name,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(body)).toString('base64url')
  return `${encoded}.${sign(encoded)}`
}

function verifyToken(token: string | undefined): Session | null {
  if (!token) return null
  const [encoded, signature] = token.split('.')
  if (!encoded || !signature) return null

  const expected = sign(encoded)
  const sigBuf = Buffer.from(signature)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null
  }

  try {
    const body = JSON.parse(Buffer.from(encoded, 'base64url').toString())
    if (typeof body.exp !== 'number' || body.exp < Date.now() / 1000) {
      return null
    }
    return { email: body.email, name: body.name ?? null }
  } catch {
    return null
  }
}

// ─── API pública del módulo ────────────────────────────────────────────────────

/** Valida credenciales y devuelve la sesión, o null si son inválidas. */
export async function authenticate(
  email: string,
  password: string,
): Promise<Session | null> {
  if (process.env.USE_ALELUYA_AUTH === 'true') {
    return verifyAleluyaAdmin(email, password)
  }

  const user = await prisma.adminUser.findUnique({
    where: { email: email.toLowerCase().trim() },
  })
  if (!user || !verifyPassword(password, user.passwordHash)) return null
  return { email: user.email, name: user.name }
}

/** Escribe la cookie de sesión firmada. */
export async function createSession(session: Session): Promise<void> {
  const store = await cookies()
  store.set(SESSION_COOKIE, createToken(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function destroySession(): Promise<void> {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
}

/** Lee y verifica la sesión actual (para server components y route handlers). */
export async function getSession(): Promise<Session | null> {
  const store = await cookies()
  return verifyToken(store.get(SESSION_COOKIE)?.value)
}

/**
 * Para usar al inicio de route handlers de admin. Devuelve la sesión o null;
 * el caller responde 401 si es null.
 */
export async function requireSession(): Promise<Session | null> {
  return getSession()
}

// ─── Adaptador de integración con Aleluya (stub listo para conectar) ────────────
/**
 * TODO(prod): implementar contra el API real de Aleluya.
 *
 * El backend (nominapp_api) autentica vía Devise + Doorkeeper + bearer tokens
 * firmados y expone roles mediante OrganizerAccess (viewer/editor/superadmin/
 * external_organizer). El flujo esperado:
 *
 *   1. Intercambiar email/password (o un token existente) por un bearer token
 *      llamando al endpoint de login del API de Aleluya (POST ${ALELUYA_API_URL}/).
 *   2. Con el bearer token, consultar el "whoami"/perfil y verificar que el
 *      usuario tenga OrganizerAccess con rol `superadmin`.
 *   3. Devolver la sesión solo si es superadmin; de lo contrario null.
 *
 * Ejemplo (pseudocódigo):
 *   const res = await fetch(`${process.env.ALELUYA_API_URL}/`, {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ email, password }),
 *   })
 *   if (!res.ok) return null
 *   const { token, user } = await res.json()
 *   if (!user.organizer_accesses?.some(a => a.role === 'superadmin')) return null
 *   return { email: user.email, name: user.name }
 */
async function verifyAleluyaAdmin(
  _email: string,
  _password: string,
): Promise<Session | null> {
  throw new Error(
    'verifyAleluyaAdmin no implementado. Configura USE_ALELUYA_AUTH="false" ' +
      'para usar auth local, o implementa este adaptador contra el API de Aleluya.',
  )
}
