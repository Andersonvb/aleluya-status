# 00 · Visión general y arquitectura

## Qué es

**Aleluya Status Page** es una aplicación web que muestra el estado operativo de
los servicios de Aleluya (una plataforma de nómina colombiana) e informa
incidentes y mantenimientos. Tiene dos caras:

- **Vista pública** (`/status`): cualquiera ve el estado general del sistema, el
  estado por componente, incidentes activos, mantenimientos e historial reciente.
- **Panel admin** (`/admin/status`): usuarios autenticados cambian estados,
  crean/actualizan/resuelven incidentes, programan mantenimientos y ven el
  historial de cambios.

Está diseñada para verse como parte del producto: reutiliza los tokens de diseño,
tipografías (Montserrat/Sora), logo y patrones de componentes del frontend real
de Aleluya (`nominapp_react`).

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework full-stack | **Next.js 15** (App Router) sobre **React 19** + **TypeScript** |
| Estilos | **Tailwind CSS v4** (`@theme` tokens) + `tailwind-variants` |
| ORM / datos | **Prisma** |
| Base de datos | **SQLite** (desarrollo) → **PostgreSQL** (producción) |
| Fetching cliente | **TanStack React Query** |
| Validación | **Zod** |
| UI extra | `lucide-react` (iconos), `sonner` (toasts) |
| Auth | Sesión local (scrypt + cookie firmada HMAC); adaptador para el API de Aleluya |

**Es una sola app (monolito full-stack)**: el mismo proyecto Next.js sirve el
frontend (páginas React) y el backend (route handlers en `src/app/api/**`). No
hay servidor aparte.

## Arquitectura general

```mermaid
flowchart TB
    subgraph Client["🌐 Navegador"]
        Public["Vista pública /status<br/>(Server Component)"]
        AdminUI["Panel admin /admin/status<br/>(Client Components + React Query)"]
        Login["/admin/login"]
    end

    subgraph Next["▲ Next.js 15 (servidor Node)"]
        direction TB
        subgraph Pages["Páginas (App Router)"]
            SSR["Server Components<br/>status/page.tsx · admin/status/page.tsx"]
        end
        subgraph API["Route handlers /api/**"]
            AuthAPI["auth: login · logout · session"]
            PublicAPI["público: status · components(GET)<br/>incidents(GET) · maintenances(GET)"]
            AdminAPI["admin (protegido): mutaciones de<br/>components · incidents · maintenances · history"]
        end
        subgraph Lib["src/lib (dominio)"]
            Services["services.ts · serializers.ts"]
            Auth["auth.ts (sesión + adaptador)"]
            Http["http.ts (requireAdmin, parseBody+Zod)"]
            Status["status.ts (estados + derivación)"]
            Prisma["prisma.ts (cliente singleton)"]
        end
    end

    DB[("🗄️ Base de datos<br/>SQLite (dev) / PostgreSQL (prod)")]
    Aleluya["API de Aleluya<br/>(ALELUYA_API_URL)<br/>· integración futura de auth ·"]

    Public -->|render server-side| SSR
    AdminUI -->|fetch JSON| API
    Login -->|POST credenciales| AuthAPI
    SSR --> Services
    API --> Http --> Auth
    API --> Services
    Services --> Prisma
    Auth --> Prisma
    Services --> Status
    Prisma <--> DB
    Auth -. "cuando USE_ALELUYA_AUTH=true<br/>(hoy NO se usa)" .-> Aleluya

    classDef future stroke-dasharray: 5 5,fill:#f4e9fe;
    class Aleluya future;
```

## Flujo de una petición

**Lectura pública (`GET /status`)** — renderizado en el servidor, sin auth:

```mermaid
sequenceDiagram
    participant U as Navegador
    participant P as status/page.tsx (Server Component)
    participant S as lib/services.ts
    participant DB as Prisma → BD

    U->>P: GET /status
    P->>S: getPublicStatus()
    S->>DB: componentes, incidentes, mantenimientos
    DB-->>S: filas
    S->>S: deriveSystemStatus() + agrupar + serializar
    S-->>P: PublicStatusDTO
    P-->>U: HTML renderizado
```

**Mutación admin (ej. cambiar estado de un componente)** — protegida:

```mermaid
sequenceDiagram
    participant UI as ComponentsPanel (cliente)
    participant C as lib/client.ts (api.post)
    participant R as /api/components/[id]/status
    participant H as lib/http.ts
    participant DB as Prisma → BD
    participant Q as React Query

    UI->>C: cambiar estado + nota
    C->>R: POST JSON (cookie de sesión)
    R->>H: requireAdmin()  →  parseBody(changeStatusSchema)
    H-->>R: session OK + data válida
    R->>DB: $transaction: update Component + create ComponentStatusChange
    DB-->>R: componente actualizado
    R-->>C: 200 { component }
    C-->>UI: ok
    UI->>Q: invalidateQueries(['admin','components'],['admin','history'])
    Q-->>UI: refetch + toast de éxito
```

## Estructura de carpetas

```mermaid
flowchart TD
    root["aleluya_status/"]
    root --> prisma["prisma/<br/>schema.prisma · seed.ts"]
    root --> public["public/<br/>aleluya-logo(.white).svg"]
    root --> claude[".claude/<br/>launch.json · diagrams/"]
    root --> src["src/"]

    src --> app["app/"]
    src --> comp["components/"]
    src --> lib["lib/"]
    src --> types["types/ (DTOs compartidos)"]

    app --> globals["globals.css (tokens de diseño)"]
    app --> statusr["status/ (vista pública)"]
    app --> adminr["admin/ (login + status protegido)"]
    app --> apir["api/ (route handlers REST)"]

    comp --> ui["ui/ (primitivos: Button, Badge, Card,<br/>Alert, Modal, Field, Spinner)"]
    comp --> statusc["status/ (piezas de la vista pública)"]
    comp --> adminc["admin/ (paneles del dashboard)"]
    comp --> brand["brand.tsx (logo + headers)"]

    lib --> ls["status.ts · services.ts · serializers.ts"]
    lib --> la["auth.ts · http.ts · client.ts"]
    lib --> lp["prisma.ts · validation.ts · utils.ts"]
```

### Roles de los módulos clave de `src/lib`

| Archivo | Responsabilidad |
|---------|-----------------|
| `status.ts` | **Fuente de verdad** de estados (componente/incidente/mantenimiento/sistema), sus metadatos visuales (labels, intents) y `deriveSystemStatus()`. |
| `services.ts` | Arma el `PublicStatusDTO` (agrega y agrupa datos para la vista pública). |
| `serializers.ts` | Convierte modelos Prisma → DTOs (fechas a ISO). |
| `validation.ts` | Esquemas **Zod** para validar el body de cada endpoint. |
| `http.ts` | Helpers de respuesta JSON + `requireAdmin()` (guard de sesión) + `parseBody()`. |
| `auth.ts` | Sesión local (scrypt + cookie HMAC) y `verifyAleluyaAdmin()` (stub de integración). |
| `prisma.ts` | Cliente Prisma como singleton (evita múltiples conexiones en dev). |
| `client.ts` | Cliente `fetch` tipado usado por los paneles del admin. |
| `utils.ts` | `cn()` (clsx+tailwind-merge) y formateo de fechas es-CO. |

## Puertos y entornos

- Dev: `pnpm dev` levanta en **puerto 3100** (para no chocar con el API de
  Aleluya que corre en 3000).
- Rutas: público `/status`, admin `/admin/status`, login `/admin/login`, raíz `/`
  redirige a `/status`.
