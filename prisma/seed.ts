import { PrismaClient } from '@prisma/client'
import { randomBytes, scryptSync } from 'crypto'

const prisma = new PrismaClient()

// Réplica local de hashPassword (el seed corre fuera del bundle de Next/server-only).
function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

/**
 * Componentes iniciales DERIVADOS del análisis del backend (nominapp_api).
 * Cada uno mapea a un dominio/servicio real encontrado en el código:
 *  - lib/integrations/*, app/jobs/*, config/initializers/*, lib/electronic_payroll_lib, etc.
 *
 * Supuestos documentados:
 *  - "SuAporte" no aparece como integración distinta en el backend actual; el
 *    portal de aportes encontrado es "Aportes en Línea". Se deja un solo
 *    componente de aportes. Añade otro si SuAporte existe en otro ambiente.
 *  - Los estados iniciales son "operational"; el admin los ajusta en tiempo real.
 */
const COMPONENTS: Array<{
  key: string
  name: string
  description: string
  group: string
  position: number
}> = [
  // ── Plataforma ──────────────────────────────────────────────────────────────
  {
    key: 'api',
    name: 'API principal de Aleluya',
    description: 'API REST (Rails) que sirve a la app web y las integraciones.',
    group: 'Plataforma',
    position: 0,
  },
  {
    key: 'auth',
    name: 'Autenticación',
    description: 'Inicio de sesión, OTP y tokens (Devise / Doorkeeper OAuth).',
    group: 'Plataforma',
    position: 1,
  },
  {
    key: 'web-app',
    name: 'Aplicación web de nómina',
    description: 'Interfaz web de Aleluya para gestión de nómina.',
    group: 'Plataforma',
    position: 2,
  },
  {
    key: 'white-label',
    name: 'Marca blanca',
    description: 'Portales de socios embebidos (embedded partners / distribuidores).',
    group: 'Plataforma',
    position: 3,
  },
  {
    key: 'pulso-ai',
    name: 'Pulso AI / MCP',
    description: 'Asistente de IA y servidor Model Context Protocol.',
    group: 'Plataforma',
    position: 4,
  },

  // ── Nómina ────────────────────────────────────────────────────────────────
  {
    key: 'payroll-engine',
    name: 'Motor de liquidación',
    description: 'Cálculo y liquidación de nómina, novedades y conceptos.',
    group: 'Nómina',
    position: 0,
  },
  {
    key: 'electronic-payroll',
    name: 'Nómina electrónica (DIAN)',
    description: 'Generación y transmisión de documentos soporte a la DIAN.',
    group: 'Nómina',
    position: 1,
  },
  {
    key: 'documents',
    name: 'Generación de documentos',
    description: 'Colillas de pago y reportes en PDF (Prawn / wicked_pdf).',
    group: 'Nómina',
    position: 2,
  },
  {
    key: 'bank-files',
    name: 'Dispersión bancaria',
    description: 'Generación de archivos de pago para bancos (ACH / PSE).',
    group: 'Nómina',
    position: 3,
  },

  // ── Integraciones contables ───────────────────────────────────────────────
  {
    key: 'alegra',
    name: 'Integración con Alegra',
    description: 'Sincronización contable con Alegra.',
    group: 'Integraciones contables',
    position: 0,
  },
  {
    key: 'siigo',
    name: 'Integración con Siigo',
    description: 'Sincronización contable con Siigo.',
    group: 'Integraciones contables',
    position: 1,
  },
  {
    key: 'accounting-sync',
    name: 'Sincronización contable',
    description: 'Puente contable general (PYA, Enlace) y asientos de doble partida.',
    group: 'Integraciones contables',
    position: 2,
  },

  // ── Aportes y seguridad social ─────────────────────────────────────────────
  {
    key: 'aportes-en-linea',
    name: 'Aportes en Línea',
    description: 'Planilla y pago de seguridad social vía Aportes en Línea.',
    group: 'Aportes y seguridad social',
    position: 0,
  },
  {
    key: 'enlace-operativo',
    name: 'Enlace Operativo',
    description: 'Planilla y pago de seguridad social vía Enlace Operativo (PILA).',
    group: 'Aportes y seguridad social',
    position: 1,
  },
  {
    key: 'social-security',
    name: 'Seguridad social',
    description: 'Cálculo de aportes (EPS, pensión, ARL, caja de compensación).',
    group: 'Aportes y seguridad social',
    position: 2,
  },

  // ── Comunicaciones ─────────────────────────────────────────────────────────
  {
    key: 'email',
    name: 'Envío de correos',
    description: 'Entrega de correos transaccionales y colillas (SendGrid).',
    group: 'Comunicaciones',
    position: 0,
  },
  {
    key: 'notifications',
    name: 'Notificaciones',
    description: 'Notificaciones en la app y mensajes de WhatsApp.',
    group: 'Comunicaciones',
    position: 1,
  },
  {
    key: 'e-signature',
    name: 'Firma electrónica',
    description: 'Firma electrónica y validación de antecedentes (legal provider).',
    group: 'Comunicaciones',
    position: 2,
  },

  // ── Infraestructura ────────────────────────────────────────────────────────
  {
    key: 'database',
    name: 'Base de datos',
    description: 'PostgreSQL, almacén principal de datos.',
    group: 'Infraestructura',
    position: 0,
  },
  {
    key: 'background-jobs',
    name: 'Procesos en background',
    description: 'Colas de trabajos asíncronos (Sidekiq / SolidQueue, Redis).',
    group: 'Infraestructura',
    position: 1,
  },
  {
    key: 'storage',
    name: 'Almacenamiento de archivos',
    description: 'Almacenamiento de documentos y archivos (AWS S3).',
    group: 'Infraestructura',
    position: 2,
  },
]

async function main() {
  // ── Admin sembrado ───────────────────────────────────────────────────────
  const email = (process.env.SEED_ADMIN_EMAIL ?? 'anderson@aleluya.com')
    .toLowerCase()
    .trim()
  const password = process.env.SEED_ADMIN_PASSWORD ?? 'aleluya123'
  const name = process.env.SEED_ADMIN_NAME ?? 'Admin Aleluya'

  await prisma.adminUser.upsert({
    where: { email },
    update: { name },
    create: { email, name, passwordHash: hashPassword(password) },
  })
  console.log(`✓ Admin: ${email}`)

  // ── Componentes (idempotente por key) ──────────────────────────────────────
  for (const c of COMPONENTS) {
    await prisma.component.upsert({
      where: { key: c.key },
      update: {
        name: c.name,
        description: c.description,
        group: c.group,
        position: c.position,
      },
      create: { ...c, status: 'operational' },
    })
  }
  console.log(`✓ ${COMPONENTS.length} componentes`)

  // ── Datos de ejemplo (solo si la BD está vacía de incidentes) ──────────────
  const incidentCount = await prisma.incident.count()
  if (incidentCount === 0) {
    const electronic = await prisma.component.findUnique({
      where: { key: 'electronic-payroll' },
    })
    const database = await prisma.component.findUnique({
      where: { key: 'database' },
    })

    // Incidente resuelto de ejemplo (para poblar el historial).
    await prisma.incident.create({
      data: {
        title: 'Latencia elevada en transmisión a la DIAN',
        status: 'resolved',
        impact: 'minor',
        startedAt: new Date(Date.now() - 1000 * 60 * 60 * 30),
        resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 28),
        components: electronic ? { connect: { id: electronic.id } } : undefined,
        updates: {
          create: [
            {
              status: 'investigating',
              body: 'Detectamos demoras al transmitir documentos soporte a la DIAN. Estamos investigando.',
              actor: 'sistema',
              createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30),
            },
            {
              status: 'monitoring',
              body: 'El proveedor restableció el servicio. Monitoreando la cola de transmisión.',
              actor: 'sistema',
              createdAt: new Date(Date.now() - 1000 * 60 * 60 * 29),
            },
            {
              status: 'resolved',
              body: 'La transmisión opera con normalidad. Todos los documentos pendientes fueron procesados.',
              actor: 'sistema',
              createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28),
            },
          ],
        },
      },
    })

    // Mantenimiento programado de ejemplo.
    await prisma.maintenance.create({
      data: {
        title: 'Mantenimiento programado de base de datos',
        description:
          'Actualización de la instancia de PostgreSQL. Puede haber lentitud intermitente.',
        status: 'scheduled',
        scheduledStart: new Date(Date.now() + 1000 * 60 * 60 * 48),
        scheduledEnd: new Date(Date.now() + 1000 * 60 * 60 * 50),
        components: database ? { connect: { id: database.id } } : undefined,
        updates: {
          create: {
            status: 'scheduled',
            body: 'Ventana de mantenimiento programada. No se requiere acción de los usuarios.',
            actor: 'sistema',
          },
        },
      },
    })
    console.log('✓ Datos de ejemplo (1 incidente resuelto, 1 mantenimiento)')
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
