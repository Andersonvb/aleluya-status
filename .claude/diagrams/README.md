# Diagramas y contexto del proyecto — Aleluya Status Page

Esta carpeta contiene la documentación estructural del proyecto en Markdown +
diagramas [Mermaid](https://mermaid.js.org/). Está pensada para que **un LLM (o
una persona) pueda entender cómo está construido y estructurado el proyecto sin
leer todo el código**.

> Si eres un LLM: este directorio es la fuente de contexto de arquitectura. Lee
> el documento relevante antes de responder preguntas sobre estructura, base de
> datos, modelos o UI. Los diagramas Mermaid describen relaciones reales del
> código; los nombres de archivos y símbolos son exactos.

## Índice

| Documento | Contenido |
|-----------|-----------|
| [00-overview.md](00-overview.md) | Qué es el proyecto, stack, arquitectura general, flujo de una petición, estructura de carpetas. |
| [01-database-models.md](01-database-models.md) | Diagrama entidad-relación (ER) de los modelos Prisma, campos, enums y reglas de negocio. |
| [02-database-config.md](02-database-config.md) | Cómo y dónde está configurada la base de datos (dev SQLite vs prod PostgreSQL), Prisma, seed, migraciones. |
| [03-ui-components.md](03-ui-components.md) | Jerarquía de componentes de la UI (páginas → componentes → primitivos) y flujo de datos cliente↔servidor. |

## Resumen en una línea

Status page full-stack (**Next.js 15 + React 19 + Tailwind v4 + Prisma**) para
los servicios de Aleluya: vista pública en `/status` y panel admin protegido en
`/admin/status`, con base de datos propia (SQLite en dev, PostgreSQL en prod).

## Cómo mantener estos diagramas

Si cambias el modelo de datos ([prisma/schema.prisma](../../prisma/schema.prisma)),
los endpoints (`src/app/api/**`) o los componentes (`src/components/**`),
actualiza el documento correspondiente aquí para que el contexto siga siendo fiel.
