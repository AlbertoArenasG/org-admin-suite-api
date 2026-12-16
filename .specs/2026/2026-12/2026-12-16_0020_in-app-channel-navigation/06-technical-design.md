# Diseño técnico

## Contrato

`PATCH /v1/in-app-channels/:channelId`: se retira `name` del DTO y del flujo de actualización; los demás campos siguen opcionales. Se rechaza una propiedad `name` si se envía. `POST` conserva el nombre obligatorio y permite duplicados.

`GET /v1/in-app-notifications`: cada elemento de `entries` añade `channel_name` obtenido del canal visible, sin almacenar un snapshot. Conserva IDs y respuesta paginada.

`GET /v1/in-app-channels/:channelId/entries/window?limit=20[&anchor_entry_id=ID|&older_than=ID|&newer_than=ID]`: JWT y autorización actual de lectura. Sin cursor: últimas `limit` entradas. `anchor_entry_id`: hasta `limit` anteriores, objetivo y hasta `limit` posteriores. `older_than`/`newer_than`: hasta `limit` entradas excluyendo cursor. Respuesta `{entries:[...],target_entry_id:string|null,older_cursor:string|null,newer_cursor:string|null,has_older:boolean,has_newer:boolean}` en orden cronológico; entradas incluyen `read_at`. `limit` 1..100; cursores mutuamente excluyentes. Los cursores son IDs públicos, no offsets; el backend resuelve `(createdAt,_id)` internamente para orden estable. `older_cursor` y `newer_cursor` son IDs de los extremos cargados cuando existe más en esa dirección. Cursor no visible: 404. No modifica lecturas.

## Contrato e Impacto Entre Repositorios

Consumidor: futuro frontend de canales. `PATCH` deja de aceptar `name` (cambio deliberado antes de existir canales/consumidor). La bandeja agrega `channel_name` y el nuevo GET habilita enlaces enfocados y scroll continuo. El frontend construirá rutas locales por IDs y resaltará `target_entry_id`; no requiere host configurado. Responsable de validar HTTP: usuario. Documento vivo: `docs/frontend/in-app-channels-handoff.md`.

## Registro de Artefactos

| Artefacto | Tipo | Ubicación | Responsabilidad y dependencias | Estado |
| --- | --- | --- | --- | --- |
| `InAppChannel`, `InAppChannelProps` | dominio | `src/internal/domain/entities/in-app-channel/in-app-channel.entity.ts` | impedir cambio de nombre; sin infra | modify |
| `EntityNotFoundExceptionCode` | excepción | `src/internal/domain/exceptions/entity-not-found.exception.ts` | código de entrada ausente | modify |
| `IInAppChannelRepository`, `IInAppChannelEntryRepository` | puertos | `src/internal/domain/ports/repositories/in-app-channel/` | lectura por IDs y ventanas sin Mongoose en aplicación | modify |
| `UpdateInAppChannelUseCase` | caso de uso | `src/internal/application/use-cases/in-app-channel/update-in-app-channel.use-case.ts` | retirar renombrado | modify |
| `ListInAppNotificationsUseCase` | caso de uso | `src/internal/application/use-cases/in-app-channel/list-in-app-notifications.use-case.ts` | agregar nombre por canal en lote | modify |
| `ListInAppEntryWindowUseCase` | caso de uso | `src/internal/application/use-cases/in-app-channel/list-in-app-entry-window.use-case.ts` | acceso, lectura personal, ventana y 404 | new |
| `ListInAppEntryWindowQuery`, handler | CQRS | `src/internal/infra/cqrs/queries/in-app-channel/in-app-channel.queries.ts` | delegación | modify |
| `MongooseInAppChannelRepository`, `MongooseInAppChannelEntryRepository` | adaptadores | `src/internal/infra/persistence/mongoose/repositories/in-app-channel/` | lectura en lote y cursores por `(createdAt,_id)` | modify |
| `InAppChannelEntrySchema` | esquema/índice | `src/internal/infra/persistence/mongoose/schemas/in-app-channel/in-app-channel-entry.schema.ts` | índice por canal, fecha, `_id` | modify |
| `UpdateInAppChannelRequestDto`, `ListInAppEntryWindowRequestDto` | request DTO | `src/internal/infra/api/dto/in-app-channel/in-app-channel.request.dto.ts` | validación HTTP | modify/new |
| `InAppChannelController`, `InAppNotificationController` | HTTP | `src/internal/infra/api/controllers/in-app-channel/` | rutas y presentaciones | modify |
| `InAppChannelPresenter` | presenter | `src/internal/infra/api/presenters/in-app-channel/in-app-channel.presenter.ts` | formato de entradas existente | reuse |
| `InAppChannelsModule` | DI | `src/modules/in-app-channels.module.ts` | registrar caso de uso y handler | modify |
| Mensaje de error de entrada | i18n | `src/internal/infra/i18n/locales/{es,en}/errors.json` | 404 localizado | modify |
| Handoff y Postman | docs | `docs/frontend/in-app-channels-handoff.md`, `docs/icsacv-api.postman_collection.json` | contratos finales | modify |
| Permisos/seed | autorización | módulo vigente | reutilizar permisos y membresía | reuse |
| Migración | persistencia | ninguna | colecciones vacías; índice declarado en schema | not_applicable |
| Frontend | consumidor | otro repo | solo handoff; UI fuera de alcance | not_applicable |

## Riesgos y validación

- Colisiones de timestamp y entradas insertadas durante scroll: orden total `(createdAt,_id)`, consultas acotadas y verificación manual por usuario.
- Exposición entre canales o antes de membresía: resolver cursor por canal y `visible_from`, comprobar acceso antes; validación manual por usuario.
- Contrato de avisos tras archivar/remover: reutilizar pipeline visible y validar manualmente.
- Verificación estática: build y ESLint enfocado por agente; no ejecutar suites de pruebas sin petición.
