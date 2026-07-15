# Estado de Aleluya — Status Page

Página de estado (status page) para los servicios de Aleluya, con vista pública y
panel de administración. Construida para verse y sentirse como una extensión
natural del producto: reutiliza los mismos tokens de diseño, tipografías, logo y
patrones de componentes del frontend de Aleluya (`nominapp_react`).

Inspirada en status pages como Stripe, GitHub, OpenAI o Atlassian.

> 📐 **Documentación de arquitectura**: en [`.claude/diagrams/`](.claude/diagrams/)
> hay diagramas (Mermaid) del proyecto — visión general, modelos de datos,
> configuración de la BD y componentes de UI.

---

## Características

**Vista pública (`/status`)**
- Estado general del sistema derivado automáticamente del peor estado entre los componentes.
- Componentes agrupados por categoría, cada uno con su estado independiente.
- Incidentes activos con timeline de actualizaciones.
- Mantenimientos en curso y programados.
- Historial reciente de incidentes.
- Marca oficial de Aleluya (logo, colores, tipografías) y diseño responsive.

**Panel admin (`/admin/status`)** — protegido por sesión
- Cambiar el estado de cualquier componente con una nota (queda en el historial).
- CRUD de componentes + visibilidad (mostrar/ocultar).
- Crear, actualizar y **resolver** incidentes publicando actualizaciones en su timeline.
- Programar y actualizar mantenimientos.
- Historial completo de cambios de estado con autor y fecha.
- Confirmaciones antes de acciones destructivas, feedback con toasts y manejo de errores.

Los 5 estados de componente: **Operacional · Rendimiento degradado · Interrupción
parcial · Interrupción mayor · En mantenimiento**.

---

## Stack

| Capa | Tecnología | Por qué |
|------|-----------|---------|
| Framework | **Next.js 15 (App Router) + React 19 + TypeScript** | Full-stack en un solo deployable (páginas + API). React 19 = misma versión que Aleluya. |
| Estilos | **Tailwind CSS v4 + `tailwind-variants`** | Réplica exacta del design system de Aleluya (mismos `@theme` tokens, `tv()`, fuentes Montserrat/Sora). |
| Datos | **Prisma + SQLite (dev) / PostgreSQL (prod)** | Cero config en local; en prod se alinea con el PostgreSQL de Aleluya cambiando una variable. |
| Estado UI | **TanStack React Query** + **Sonner** | Mismas librerías que el frontend de Aleluya. |
| Validación | **Zod** | Validación de entrada en todos los endpoints. |
| Iconos | **lucide-react** | Mismo set de iconos que Aleluya. |

> La status page tiene **su propia base de datos** porque el API de Aleluya no
> expone endpoints de estado. La URL del API de Aleluya (`ALELUYA_API_URL`)
> queda como variable configurable para la integración de auth futura.

---

## Cómo correr localmente

Requisitos: Node 20+ y pnpm.

```bash
# 1. Instalar dependencias
pnpm install

# 2. Copiar variables de entorno
cp .env.example .env

# 3. Preparar la base de datos (genera cliente, crea schema y siembra datos)
pnpm setup

# 4. Levantar en desarrollo (puerto 3100, para no chocar con el API de Aleluya en 3000)
pnpm dev
```

- Vista pública: <http://localhost:3100/status>
- Panel admin: <http://localhost:3100/admin/status>

**Credenciales admin sembradas** (configurables en `.env`):
`anderson@aleluya.com` / `aleluya123`

### Scripts útiles

| Script | Acción |
|--------|--------|
| `pnpm setup` | genera cliente Prisma + crea schema + siembra |
| `pnpm db:seed` | siembra componentes + admin + datos de ejemplo (idempotente) |
| `pnpm db:reset` | recrea la BD desde cero y re-siembra |
| `pnpm typecheck` | chequeo de tipos |
| `pnpm build` | build de producción |

---

## Endpoints

### Públicos (sin auth)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/status` | Payload agregado: estado global, componentes agrupados, incidentes activos/recientes, mantenimientos. |
| `GET` | `/api/components` | Lista de componentes (solo visibles). |
| `GET` | `/api/incidents` | Lista de incidentes (`?status=active|resolved`). |
| `GET` | `/api/incidents/:id` | Detalle de un incidente. |
| `GET` | `/api/maintenances` | Lista de mantenimientos (`?status=upcoming|active|completed`). |
| `GET` | `/api/maintenances/:id` | Detalle de un mantenimiento. |

### Admin (requieren sesión)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/auth/login` | Iniciar sesión (setea cookie). |
| `POST` | `/api/auth/logout` | Cerrar sesión. |
| `GET` | `/api/auth/session` | Sesión actual. |
| `POST` | `/api/components` | Crear componente. |
| `PATCH` | `/api/components/:id` | Editar componente (incluye `isVisible`). |
| `DELETE` | `/api/components/:id` | Eliminar componente. |
| `POST` | `/api/components/:id/status` | **Cambiar estado** + nota (registra historial). |
| `GET` | `/api/components/:id/history` | Historial de un componente. |
| `GET` | `/api/history` | Historial global de cambios de estado. |
| `POST` | `/api/incidents` | Crear incidente (con primera actualización). |
| `PATCH` | `/api/incidents/:id` | Editar metadatos del incidente. |
| `POST` | `/api/incidents/:id/updates` | Publicar actualización / **resolver**. |
| `POST` | `/api/maintenances` | Programar mantenimiento. |
| `PATCH` | `/api/maintenances/:id` | Editar mantenimiento. |
| `POST` | `/api/maintenances/:id/updates` | Actualizar / avanzar estado del mantenimiento. |

`GET /api/components` devuelve **todos** los componentes (incluyendo ocultos) si
hay sesión admin; de lo contrario solo los visibles.

---

## Modelo de datos

Definido en [`prisma/schema.prisma`](prisma/schema.prisma):

- **`Component`** — servicio evaluado (key, nombre, grupo, `status`, `position`, `isVisible`).
- **`ComponentStatusChange`** — historial inmutable de cambios de estado (from/to, nota, `actor`).
- **`Incident`** — incidente (título, `status`, `impact`, `startedAt`/`resolvedAt`) ↔ N componentes.
- **`IncidentUpdate`** — cada actualización del timeline de un incidente.
- **`Maintenance`** — mantenimiento programado (ventana `scheduledStart`/`scheduledEnd`) ↔ N componentes.
- **`MaintenanceUpdate`** — actualizaciones de un mantenimiento.
- **`AdminUser`** — usuario admin (email + hash scrypt). Fallback cuando no se usa auth de Aleluya.

Estados (fuente de verdad en [`src/lib/status.ts`](src/lib/status.ts)):

- **Componente**: `operational`, `degraded`, `partial_outage`, `major_outage`, `maintenance`.
- **Incidente**: `investigating` → `identified` → `monitoring` → `resolved`; impacto `none|minor|major|critical`.
- **Mantenimiento**: `scheduled` → `in_progress` → `completed`.

El **estado global** del sistema se deriva automáticamente del peor estado entre
los componentes visibles (`deriveSystemStatus`).

---

## Componentes detectados en el backend

Derivados del análisis de `nominapp_api` (integraciones en `lib/integrations/*`,
jobs en `app/jobs/*`, initializers, `electronic_payroll_lib`, etc.). Sembrados en
[`prisma/seed.ts`](prisma/seed.ts), agrupados en 6 categorías:

- **Plataforma**: API principal, Autenticación (Devise/Doorkeeper), App web, Marca blanca, Pulso AI / MCP.
- **Nómina**: Motor de liquidación, Nómina electrónica (DIAN), Generación de documentos, Dispersión bancaria.
- **Integraciones contables**: Alegra, Siigo, Sincronización contable (PYA/Enlace).
- **Aportes y seguridad social**: Aportes en Línea, Seguridad social (EPS/ARL/pensión).
- **Comunicaciones**: Envío de correos (SendGrid), Notificaciones/WhatsApp, Firma electrónica.
- **Infraestructura**: Base de datos (PostgreSQL), Procesos background (Sidekiq/Redis), Almacenamiento (S3).

---

## Estructura del proyecto

```
aleluya_status/
├── prisma/
│   ├── schema.prisma        # Modelo de datos
│   └── seed.ts              # Componentes iniciales + admin + datos de ejemplo
├── public/
│   ├── aleluya-logo.svg     # Logo oficial (del repo de frontend)
│   └── aleluya-logo-white.svg
├── src/
│   ├── app/
│   │   ├── globals.css      # Design tokens de Aleluya (Tailwind v4 @theme)
│   │   ├── status/          # Vista pública /status
│   │   ├── admin/           # /admin/login y /admin/status (protegido)
│   │   └── api/             # Route handlers (endpoints REST)
│   ├── components/
│   │   ├── ui/              # Primitivos: Button, Badge, Card, Alert, Modal, Field…
│   │   ├── status/          # Piezas de la vista pública
│   │   └── admin/           # Paneles del admin (componentes, incidentes, etc.)
│   ├── lib/
│   │   ├── status.ts        # Fuente de verdad de estados + derivación global
│   │   ├── auth.ts          # Sesión local + adaptador para auth de Aleluya
│   │   ├── prisma.ts        # Cliente Prisma (singleton)
│   │   ├── services.ts      # Agregación del status público
│   │   ├── serializers.ts   # Modelos Prisma → DTOs
│   │   ├── validation.ts    # Esquemas Zod
│   │   ├── http.ts          # Helpers de respuesta + guard de admin
│   │   └── client.ts        # Cliente fetch del navegador
│   └── types/               # DTOs compartidos API ↔ frontend
└── README.md
```

---

## Integración con el API de Aleluya — TODOs para producción

1. **Base de datos** — En `prisma/schema.prisma` cambiar `provider = "postgresql"`
   y apuntar `DATABASE_URL` al PostgreSQL de producción. Luego `pnpm exec prisma migrate deploy`.
2. **URL del API** — Reemplazar `ALELUYA_API_URL="http://localhost:3000"` por el
   ambiente real (staging/prod).
3. **Autenticación real** — Poner `USE_ALELUYA_AUTH="true"` e implementar
   `verifyAleluyaAdmin()` en [`src/lib/auth.ts`](src/lib/auth.ts). El adaptador ya
   está documentado: intercambiar credenciales por un bearer token contra el API
   de Aleluya y exigir rol `superadmin` de `OrganizerAccess`.
4. **Secreto de sesión** — Definir un `SESSION_SECRET` fuerte en el entorno de prod.
5. **Health checks automáticos (opcional)** — El diseño permite añadir un job que
   consulte endpoints del API de Aleluya y actualice el estado de los componentes
   automáticamente (hoy el flujo es manual desde el admin).

---

## Supuestos tomados

- Los nombres de los repos venían invertidos en el brief: `nominapp_api` es el
  **backend Rails** y `nominapp_react` es el **frontend React**. Se trabajó con esa realidad.
- **"SuAporte"** no aparece como integración distinta en el backend actual (sí
  "Aportes en Línea"); se dejó un único componente de aportes. Es trivial añadir otro.
- El color primario de Aleluya se inyecta dinámicamente por `BrandProvider` en el
  producto; aquí se fija al púrpura de marca (`#9A3DE0`) de forma estática.
- Los componentes arrancan en `operational`; el admin ajusta los estados en vivo.
- La app corre en el **puerto 3100** en dev para no colisionar con el API de Aleluya (3000).
