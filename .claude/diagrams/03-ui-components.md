# 03 · Componentes de la UI

Jerarquía de componentes React y de dónde saca cada uno sus datos. Todos los
primitivos replican el design system de Aleluya con `tailwind-variants`.

## Capas de componentes

- **`src/components/ui/`** — primitivos reutilizables (agnósticos del dominio).
- **`src/components/status/`** — piezas de la vista pública (conocen el dominio).
- **`src/components/admin/`** — paneles del dashboard admin.
- **`src/components/brand.tsx`** — logo (`AleluyaLogo`) y `PublicHeader`.

## Árbol de la vista pública (`/status`)

```mermaid
flowchart TD
    Layout["app/layout.tsx"] --> Providers["providers.tsx<br/>QueryClientProvider + Toaster (sonner)"]
    Providers --> Page["app/status/page.tsx<br/>(Server Component)"]

    Page --> Header["PublicHeader (brand.tsx)"]
    Header --> Logo["AleluyaLogo"]
    Page --> Banner["SystemBanner<br/>(estado global + última actualización)"]
    Page --> Inc["IncidentCard × N<br/>(activos + historial reciente)"]
    Page --> Maint["MaintenanceCard × N<br/>(en curso + programados)"]
    Page --> List["ComponentList<br/>(agrupa por categoría)"]
    Page --> AlertEmpty["Alert (si no hay incidentes)"]

    Inc --> Badge1["Badge"]
    Inc --> Card1["Card"]
    Inc --> Dot["StatusDot / INTENT_DOT_BG"]
    Maint --> Badge2["Badge"]
    Maint --> Card2["Card"]
    List --> Card3["Card"]
    List --> Pill["StatusPill (status-indicator)"]
    Pill --> Dot

    Page -. "datos vía" .-> Svc["lib/services.ts<br/>getPublicStatus() (server-side)"]
```

La vista pública es **Server Component**: obtiene los datos directamente con
`getPublicStatus()` (sin pasar por la API HTTP) y se renderiza en el servidor
(`export const dynamic = 'force-dynamic'` → siempre fresco).

## Árbol del panel admin (`/admin/status` y `/admin/login`)

```mermaid
flowchart TD
    LoginPage["app/admin/login/page.tsx<br/>(Client)"] --> LForm["Card + Field/Input + Button + AleluyaLogo"]
    LoginPage -. "POST /api/auth/login (lib/client)" .-> AuthAPI["API auth"]

    StatusPage["app/admin/status/page.tsx<br/>(Server: getSession() o redirect a login)"] --> Dash["AdminDashboard (Client)"]
    Dash --> DHeader["AleluyaLogo + Button (logout) + tabs"]
    Dash --> Tabs{"Tab activa"}

    Tabs --> CP["ComponentsPanel"]
    Tabs --> IP["IncidentsPanel"]
    Tabs --> MP["MaintenancesPanel"]
    Tabs --> HP["HistoryPanel"]

    CP --> CPsub["ChangeStatusModal · ComponentFormModal<br/>VisibilityButton · DeleteButton · StatusPill"]
    IP --> IPsub["IncidentRow · CreateIncidentModal<br/>UpdateIncidentModal · ComponentPicker"]
    MP --> MPsub["CreateMaintenanceModal<br/>UpdateMaintenanceModal · ComponentPicker"]
    HP --> HPsub["StatusPill (from → to) + Card"]

    CP & IP & MP & HP -. "React Query + lib/client.ts" .-> API["/api/** (route handlers)"]

    CPsub --> Prim
    IPsub --> Prim
    MPsub --> Prim
    Prim["Primitivos ui/: Modal · Field(Input/Textarea/Select)<br/>Button · Badge · Card · Spinner"]
```

Los paneles admin son **Client Components**: usan **React Query** para leer y
mutar vía `lib/client.ts` (`api.get/post/patch/delete`) contra `/api/**`. Tras
cada mutación invalidan las queries relevantes y muestran un toast (`sonner`).

## Primitivos de UI (`src/components/ui/`)

| Componente | Variantes / API | Basado en |
|------------|-----------------|-----------|
| `Button` | `variant`: solid/outlined/ghost/danger/link · `size` · `isPending` · `startIcon`/`endIcon` | Botón `rounded-full` con "lift" de Aleluya. |
| `Badge` | `intent`: success/info/warning/error/neutral · `size` | Píldora `bg-{intent}-100`/`text-{intent}-600`. |
| `Card` | contenedor | `rounded-2xl`, blanco, `shadow-2`. |
| `Alert` | `severity` + `showIcon` | `border-2` + `bg-alert-*`. |
| `Modal` | `isOpen`/`onClose`/`title`/`size` | Cierra con Escape + overlay. |
| `Field` / `Input` / `Textarea` / `Select` / `Label` | controles de formulario | Estilos de inputs de Aleluya. |
| `Spinner` | `size` | Indicador de carga. |

## Componentes de dominio (`src/components/status/`)

| Componente | Rol |
|------------|-----|
| `status-indicator.tsx` | `StatusDot` (punto con pulso), `StatusPill` (punto + label) y `INTENT_DOT_BG` (mapa estático intent→color, para que Tailwind detecte las clases). |
| `system-banner.tsx` | Banner grande del estado global (color según intent). |
| `component-list.tsx` | Lista de componentes agrupada por categoría con su `StatusPill`. |
| `incident-card.tsx` | Tarjeta de incidente + timeline de `IncidentUpdate`. |
| `maintenance-card.tsx` | Tarjeta de mantenimiento (ventana programada). |

## Flujo de datos cliente ↔ servidor (resumen)

```mermaid
flowchart LR
    subgraph Público
        SC["Server Components<br/>(status/page.tsx)"] --> Serv["lib/services.ts"]
    end
    subgraph Admin
        CC["Client Components<br/>(paneles + React Query)"] --> Cli["lib/client.ts"]
        Cli --> Routes["/api/** route handlers"]
        Routes --> Guard["lib/http.ts<br/>requireAdmin + Zod"]
    end
    Serv --> Prisma["lib/prisma.ts"]
    Routes --> Prisma
    Prisma --> DB[("BD")]
    Serv --> Ser["lib/serializers.ts → DTOs"]
    Routes --> Ser
```

**Regla clave**: la vista pública lee datos **en el servidor** (rápido, sin
exponer lógica); el admin opera **desde el cliente** contra endpoints protegidos.
Ambos comparten `lib/prisma.ts`, `lib/serializers.ts` y los tipos DTO de
`src/types`.
