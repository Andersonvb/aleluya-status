# 02 · Configuración de la base de datos

Cómo y dónde está configurada la persistencia del proyecto.

## Puntos de configuración

```mermaid
flowchart LR
    Env[".env<br/>DATABASE_URL"] --> DS
    Schema["prisma/schema.prisma<br/>datasource db { provider · url }"] --> DS
    DS["Prisma"] --> Client["@prisma/client<br/>(generado en node_modules)"]
    Client --> Singleton["src/lib/prisma.ts<br/>(singleton PrismaClient)"]
    Singleton --> App["Route handlers + services<br/>(toda lectura/escritura)"]
    Seed["prisma/seed.ts"] --> Client
    App --> DB[("Base de datos")]
    Seed --> DB

    subgraph DBS["Motor según entorno"]
        DBdev[("DEV: SQLite<br/>archivo prisma/dev.db")]
        DBprod[("PROD: PostgreSQL<br/>servidor gestionado")]
    end
    DB -.-> DBdev
    DB -.-> DBprod
```

## Dónde está cada cosa

| Qué | Dónde | Detalle |
|-----|-------|---------|
| Motor + conexión | [prisma/schema.prisma](../../prisma/schema.prisma) → bloque `datasource db` | `provider` y `url = env("DATABASE_URL")`. |
| Cadena de conexión | `.env` (`DATABASE_URL`) | No versionado. La plantilla está en [.env.example](../../.env.example). |
| Cliente de acceso | [src/lib/prisma.ts](../../src/lib/prisma.ts) | Exporta un **singleton** `prisma` (evita agotar conexiones con el hot-reload de Next). |
| Datos iniciales | [prisma/seed.ts](../../prisma/seed.ts) | Crea el admin + 21 componentes + datos de ejemplo. Idempotente (`upsert` por `key`/`email`). |
| Definición del schema | [prisma/schema.prisma](../../prisma/schema.prisma) | Modelos (ver [01-database-models.md](01-database-models.md)). |

## Desarrollo (actual) vs producción

```mermaid
flowchart TB
    subgraph Dev["🛠️ Desarrollo (config actual)"]
        direction TB
        d1["provider = sqlite"]
        d2["DATABASE_URL = file:./dev.db"]
        d3["Archivo local: prisma/dev.db<br/>(gitignored)"]
        d1 --> d2 --> d3
    end

    subgraph Prod["🚀 Producción (TODO)"]
        direction TB
        p1["provider = postgresql"]
        p2["DATABASE_URL = postgresql://user:pass@host:5432/db"]
        p3["Servidor PostgreSQL<br/>(alineado con el stack de Aleluya)"]
        p1 --> p2 --> p3
    end

    Dev -->|"1. cambiar provider<br/>2. cambiar DATABASE_URL<br/>3. prisma migrate deploy"| Prod
```

- **Hoy** la app usa **SQLite** en un archivo local `prisma/dev.db` — cero
  configuración, ideal para desarrollo. Ese archivo está en `.gitignore` (no se
  sube al repo).
- **Para producción** se migra a **PostgreSQL** (mismo motor que usa el backend
  Rails de Aleluya) cambiando dos cosas: `provider = "postgresql"` en el schema y
  la `DATABASE_URL` en el entorno. La base de datos es **propia de la status
  page**; no comparte tablas con el API de Aleluya (que no expone endpoints de
  estado).

## Variables de entorno relacionadas

| Variable | Uso |
|----------|-----|
| `DATABASE_URL` | Cadena de conexión a la BD (SQLite en dev, Postgres en prod). |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` | Credenciales del admin que crea el seed. |
| `SESSION_SECRET` | Secreto para firmar la cookie de sesión (no es de BD, pero es clave para el acceso admin). |
| `ALELUYA_API_URL` / `USE_ALELUYA_AUTH` | Integración futura de auth con el API de Aleluya (hoy no se usa). |

## Ciclo de vida / comandos

```mermaid
flowchart LR
    A["pnpm setup"] --> B["prisma generate<br/>(genera el cliente)"]
    A --> C["prisma db push<br/>(crea/actualiza tablas)"]
    A --> D["pnpm db:seed<br/>(carga datos iniciales)"]
    E["pnpm db:reset"] --> F["db push --force-reset<br/>+ seed (BD desde cero)"]
```

| Comando | Acción |
|---------|--------|
| `pnpm setup` | `prisma generate` + `prisma db push` + `pnpm db:seed`. |
| `pnpm db:generate` | Genera el cliente Prisma tipado. |
| `pnpm db:push` | Sincroniza el schema con la BD **sin** migraciones (rápido, ideal en dev). |
| `pnpm db:seed` | Ejecuta `prisma/seed.ts` (idempotente). |
| `pnpm db:reset` | Recrea la BD desde cero y re-siembra. |

> **Nota sobre migraciones**: en dev se usa `db push` (sin historial de
> migraciones). Para producción conviene adoptar `prisma migrate` (`migrate dev`
> para crear y `migrate deploy` para aplicar) y así versionar los cambios de
> esquema.
