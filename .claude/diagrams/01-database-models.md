# 01 · Modelos de base de datos (ER)

Fuente: [prisma/schema.prisma](../../prisma/schema.prisma). Ids con `cuid()`
(equivalente práctico a los UUID del backend de Aleluya). Los "enums" se guardan
como `String` porque SQLite no soporta enums nativos; los valores válidos viven
en [src/lib/status.ts](../../src/lib/status.ts).

## Diagrama entidad-relación

```mermaid
erDiagram
    Component ||--o{ ComponentStatusChange : "tiene historial"
    Component }o--o{ Incident : "afectado por (IncidentComponents)"
    Component }o--o{ Maintenance : "afectado por (MaintenanceComponents)"
    Incident ||--o{ IncidentUpdate : "timeline"
    Maintenance ||--o{ MaintenanceUpdate : "timeline"

    AdminUser {
        string id PK
        string email UK
        string name "nullable"
        string passwordHash "scrypt salt:hash"
        datetime createdAt
        datetime updatedAt
    }

    Component {
        string id PK
        string key UK "slug estable, ej: electronic-payroll"
        string name
        string description "nullable"
        string group "categoría (ver COMPONENT_GROUPS)"
        string status "default operational"
        int position "default 0, orden en el grupo"
        boolean isVisible "default true"
        datetime createdAt
        datetime updatedAt
    }

    ComponentStatusChange {
        string id PK
        string componentId FK
        string fromStatus "nullable"
        string toStatus
        string note "nullable"
        string actor "email admin, nullable"
        datetime createdAt
    }

    Incident {
        string id PK
        string title
        string status "default investigating"
        string impact "default minor"
        datetime startedAt "default now()"
        datetime resolvedAt "nullable"
        datetime createdAt
        datetime updatedAt
    }

    IncidentUpdate {
        string id PK
        string incidentId FK
        string status "estado del incidente en esta nota"
        string body
        string actor "nullable"
        datetime createdAt
    }

    Maintenance {
        string id PK
        string title
        string description "nullable"
        string status "default scheduled"
        datetime scheduledStart
        datetime scheduledEnd
        datetime createdAt
        datetime updatedAt
    }

    MaintenanceUpdate {
        string id PK
        string maintenanceId FK
        string status
        string body
        string actor "nullable"
        datetime createdAt
    }
```

## Relaciones

| Relación | Cardinalidad | Notas |
|----------|--------------|-------|
| `Component` → `ComponentStatusChange` | 1 : N | `onDelete: Cascade`. Auditoría inmutable de cambios de estado. |
| `Component` ↔ `Incident` | N : M | Implícita, join table `_IncidentComponents`. Relación `"IncidentComponents"`. |
| `Component` ↔ `Maintenance` | N : M | Implícita, join table `_MaintenanceComponents`. Relación `"MaintenanceComponents"`. |
| `Incident` → `IncidentUpdate` | 1 : N | `onDelete: Cascade`. Timeline público del incidente. |
| `Maintenance` → `MaintenanceUpdate` | 1 : N | `onDelete: Cascade`. Timeline del mantenimiento. |
| `AdminUser` | (aislada) | **No** hay FK hacia el historial. El autor de un cambio se guarda como texto (`actor` = email) para preservar el registro aunque el usuario cambie/desaparezca. |

## Valores de los "enums" (en `src/lib/status.ts`)

| Campo | Valores | Notas |
|-------|---------|-------|
| `Component.status` | `operational` · `degraded` · `partial_outage` · `major_outage` · `maintenance` | Los 5 estados públicos. Cada uno tiene `label`, `intent` (color) y `severity`. |
| `Incident.status` | `investigating` → `identified` → `monitoring` → `resolved` | Al pasar a `resolved` se fija `resolvedAt`. |
| `Incident.impact` | `none` · `minor` · `major` · `critical` | Severidad del incidente. |
| `Maintenance.status` | `scheduled` → `in_progress` → `completed` | Ciclo de vida del mantenimiento. |
| `Component.group` | `Plataforma` · `Nómina` · `Integraciones contables` · `Aportes y seguridad social` · `Comunicaciones` · `Infraestructura` | `COMPONENT_GROUPS`, define el orden de las secciones. |

## Índices definidos

- `Component`: `@@index([group, position])`
- `ComponentStatusChange`: `@@index([componentId, createdAt])`
- `Incident`: `@@index([status, startedAt])`
- `IncidentUpdate`: `@@index([incidentId, createdAt])`
- `Maintenance`: `@@index([status, scheduledStart])`
- `MaintenanceUpdate`: `@@index([maintenanceId, createdAt])`

## Reglas de negocio importantes

- **Estado global derivado**: el estado del sistema NO se almacena; se calcula con
  `deriveSystemStatus()` como el **peor** estado (mayor `severity`) entre los
  componentes con `isVisible = true`.
- **Historial de estado**: cada `POST /api/components/:id/status` crea un
  `ComponentStatusChange` dentro de una transacción junto con el `update` del
  componente (se registra aunque el estado no cambie, para trazabilidad).
- **Resolver incidente**: publicar un `IncidentUpdate` con `status = resolved`
  cambia el incidente a resuelto y setea `resolvedAt` (idempotente si ya estaba).
- **`isVisible`**: permite ocultar un componente de la vista pública sin borrarlo;
  el admin autenticado sí lo ve.
- **Actor como texto**: `actor` guarda el email del admin, no una FK.
