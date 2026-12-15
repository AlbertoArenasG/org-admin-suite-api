# Diseño técnico

## Contratos

Todos los endpoints usan `JwtAuthGuard`, DTO de request, CQRS handler, caso de uso, presenter y `ApiResponseBuilder`.

| Método y ruta | Entrada | Salida | Acceso |
| --- | --- | --- | --- |
| `GET /v1/users/options` | `search?`, `customer_id?`, `is_internal_staff?`, `page?`, `limit?` acumulables | opciones `{id,full_name,email}` paginadas | `USERS/READ_OPTIONS` derivada |
| `GET /v1/in-app-event-types/options` | — | opciones de catálogo, inicialmente `[]` | `IN_APP_EVENT_TYPES/READ_OPTIONS` derivada |
| `POST /v1/in-app-channels` | `name`, `description?`, `event_types[]`, `member_user_ids[]` | canal | `IN_APP_CHANNELS/CREATE` |
| `PATCH /v1/in-app-channels/:channelId` | campos editables opcionales; `member_user_ids` reemplaza lista preservando `visibleFrom` de miembros retenidos | canal | `IN_APP_CHANNELS/UPDATE` |
| `POST /v1/in-app-channels/:channelId/archive` | — | canal archivado | `IN_APP_CHANNELS/ARCHIVE` |
| `POST /v1/in-app-channels/:channelId/reactivate` | — | canal activo | `IN_APP_CHANNELS/ARCHIVE` |
| `DELETE /v1/in-app-channels/:channelId` | — | confirmación | `IN_APP_CHANNELS/DELETE` |
| `GET /v1/in-app-channels` | paginación | activos de los que es miembro | JWT + membresía |
| `GET /v1/in-app-channels/all` | paginación | todos los activos | `IN_APP_CHANNELS/VIEW_ALL` |
| `GET /v1/in-app-channels/archived` | paginación | todos los archivados | `IN_APP_CHANNELS/VIEW_ARCHIVED` |
| `GET /v1/in-app-channels/:channelId/entries` | paginación | entradas visibles y estado personal de lectura | JWT + membresía activa, o `VIEW_ALL` para activo, o `VIEW_ARCHIVED` para archivado; autorización estructural en guard |
| `GET /v1/in-app-notifications` | paginación | bandeja personal vigente | JWT, verificación de membresía actual |
| `PATCH /v1/in-app-notifications/:notificationId/read` | — | `read_at` UTC | JWT, solo propietario y membresía vigente |
| `GET /v1/in-app-channels/unread-counts` | — | conteos por canal activo miembro | JWT |

Las rutas estáticas `all`, `archived` y `unread-counts` preceden a las dinámicas en el controlador. Respuestas y errores usan el envelope existente. Error 400 para DTO inválido, 401 sin JWT, 403 por falta de permiso/membresía, 404 recurso inexistente. Paginación con límites de la API existente. No se exponen datos sensibles del usuario en options.

## Datos y publicación

- `in_app_channels`: ID, nombre, descripción nullable, `eventTypes[]`, `members[{userId,visibleFrom}]`, `status=ACTIVE|ARCHIVED|DELETED`, auditoría. Los miembros conservados mantienen `visibleFrom`; reingresar recibe fecha nueva.
- `in_app_channel_entries`: ID, channel ID, occurrence ID, content, formatted content nullable, actor/author IDs nullable, origin type/ID nullable, event type nullable, metadata nullable, `createdAt`. Índice único `(channelId,occurrenceId)`.
- `in_app_notifications`: ID, user ID, occurrence ID, entry IDs, readAt nullable, createdAt. Índice único `(userId,occurrenceId)`. La lectura personal se aplica a todas las entradas de esa ocurrencia.
- `PublishInAppEntryService` recibe `occurrenceId` estable, código de evento válido, contenido y metadatos optativos. Busca canales activos que contienen el código, inserta entradas idempotentemente y asegura una notificación personal por usuario miembro; los miembros repetidos entre canales se deduplican. Ante reintentos, une entradas faltantes en la misma notificación. La publicación no se expone por HTTP ni se llama desde módulos de negocio en esta spec.
- La visibilidad específica de una entrada para algunos miembros queda como extensión futura del contrato de publicación; no se habilita un filtro que hoy no puede ser ejercido.

## Autorización

`IN_APP_CHANNELS` agrega `CREATE`, `UPDATE`, `ARCHIVE`, `DELETE`, `VIEW_ALL`, `VIEW_ARCHIVED`. Las capacidades `USERS/READ_OPTIONS` e `IN_APP_EVENT_TYPES/READ_OPTIONS` se derivan del módulo directo `IN_APP_CHANNELS`; no son seleccionables en roles. `VIEW_ALL` y `VIEW_ARCHIVED` no generan notificaciones. La autorización de lectura de entradas por varias vías se aísla en un guard específico, después de JWT, y no mezcla permisos en `PermissionsGuard`.

## Contrato e impacto entre repositorios

Frontend todavía no cambia. Necesitará los endpoints y estados de este documento; el handoff `docs/frontend/in-app-channels-handoff.md` documentará respuestas, permisos y errores. `docs/icsacv-api.postman_collection.json` se actualiza con cada endpoint durante su slice. La compatibilidad de rutas anteriores se conserva.

## Registro de Artefactos

Cada renglón indica nombre exacto, tipo, ubicación, responsabilidad, dependencia y estado. Si una ruta cambia durante la implementación, se actualiza este registro antes del código afectado.

| Artefacto | Tipo y ubicación | Responsabilidad | Dependencias | Estado |
| --- | --- | --- | --- | --- |
| `GetUserOptionsUseCase` | caso de uso `src/internal/application/use-cases/user/get-user-options.use-case.ts` | opciones activas paginadas y filtradas | `IUserReadRepository`, `CustomerContextValidationService` | new |
| `GetInAppEventTypeOptionsUseCase` | caso de uso `src/internal/application/use-cases/in-app-channel/get-in-app-event-type-options.use-case.ts` | consultar catálogo | catálogo | new |
| `GetUserOptionsQuery/Handler` | query/handler `src/internal/infra/cqrs/queries/user/get-user-options.query.ts` | delegar lookup | caso de uso | new |
| `GetUserOptionsRequestDto` | DTO HTTP `src/internal/infra/api/dto/user/get-user-options.request.dto.ts` | validar filtros y paginación | DTO compartidos | new |
| `UserController` | controlador `src/internal/infra/api/controllers/user/user.controller.ts` | `GET /v1/users/options` antes de `:userId` | guard auxiliar, query, presenter | modify |
| `IUserReadRepository` y `MongooseUserReadRepositoryImpl` | puerto/adaptador `src/internal/domain/ports/repositories/user/user-read.respository.ts`, `src/internal/infra/persistence/mongoose/repositories/user/mongoose-user-read.repository.ts` | búsqueda resumida filtrada | User, Mongo | modify |
| `UserLookupPresenter` | presenter `src/internal/infra/api/presenters/user/user-lookup.presenter.ts` | respuesta de opciones | `UserLookupDto` | reuse |
| `InAppEventTypeCatalog` | catálogo `src/internal/application/services/in-app-channel/in-app-event-type.catalog.ts` | códigos y opciones localizadas, inicialmente vacíos | i18n | new |
| `GetInAppEventTypeOptionsQuery/Handler` | query/handler `src/internal/infra/cqrs/queries/in-app-channel/get-in-app-event-type-options.query.ts` | consultar catálogo | catálogo | new |
| `InAppEventTypeController` | controlador `src/internal/infra/api/controllers/in-app-channel/in-app-event-type.controller.ts` | `GET /v1/in-app-event-types/options` | guard auxiliar, query, presenter | new |
| `InAppChannel`, `InAppChannelEntry`, `InAppNotification` | entidades `src/internal/domain/entities/in-app-channel/*.ts` | invariantes de estado, pertenencia, contenido y lectura | tipos de dominio | new |
| `IInAppChannelRepository`, `IInAppChannelEntryRepository`, `IInAppNotificationRepository` | puertos `src/internal/domain/ports/repositories/in-app-channel/*.ts` | contratos de persistencia y consultas | entidades | new |
| `InAppChannelDocument`, `InAppChannelEntryDocument`, `InAppNotificationDocument` | schemas `src/internal/infra/persistence/mongoose/schemas/in-app-channel/*.schema.ts` | colecciones e índices únicos | Mongoose | new |
| `MongooseInAppChannelRepository`, `MongooseInAppChannelEntryRepository`, `MongooseInAppNotificationRepository` | adaptadores `src/internal/infra/persistence/mongoose/repositories/in-app-channel/*.repository.ts` | implementar puertos con índices, filtros e idempotencia | schemas | new |
| `CreateInAppChannelUseCase`, `UpdateInAppChannelUseCase`, `ChangeInAppChannelStatusUseCase`, `ListInAppChannelsUseCase`, `ListInAppEntriesUseCase`, `ListInAppNotificationsUseCase`, `ReadInAppNotificationUseCase`, `GetInAppUnreadCountsUseCase` | casos de uso `src/internal/application/use-cases/in-app-channel/*.use-case.ts` | una operación de negocio por clase | puertos, entidades, auth | new |
| `PublishInAppEntryService` | servicio de aplicación `src/internal/application/services/in-app-channel/publish-in-app-entry.service.ts` | publicación idempotente reutilizable | puertos | new |
| `InAppChannelAccessService`, `InAppChannelInputService` | servicios `src/internal/application/services/in-app-channel/in-app-channel-access.service.ts`, `src/internal/application/use-cases/in-app-channel/in-app-channel-input.service.ts` | reglas compartidas de acceso, eventos y miembros | auth, repositorios | new |
| Códigos de error de canales | excepciones `src/internal/domain/exceptions/entity-not-found.exception.ts` | 404 por canal/notificación inexistente | i18n | modify |
| `InAppChannelCommands` y `InAppChannelQueries` | CQRS `src/internal/infra/cqrs/commands/in-app-channel/*.ts`, `src/internal/infra/cqrs/queries/in-app-channel/*.ts` | handlers delgados | casos de uso | new |
| `InAppChannelRequestDtos` | DTOs HTTP `src/internal/infra/api/dto/in-app-channel/*.ts` | validar entradas y paginación | class-validator | new |
| `InAppChannelPresenter` | presenter `src/internal/infra/api/presenters/in-app-channel/in-app-channel.presenter.ts` | adaptar resultados | DTOs de aplicación | new |
| `InAppChannelController`, `InAppNotificationController` | controladores `src/internal/infra/api/controllers/in-app-channel/*.controller.ts` | rutas HTTP indicadas arriba | CQRS, guards, presenter | new |
| `InAppChannelAccessGuard` | guard `src/internal/infra/api/guards/in-app-channel-access.guard.ts` | autorizar entrada por membresía o permiso administrativo según estado | servicios de auth, canal | new |
| `InAppChannelsModule` | módulo Nest `src/modules/in-app-channels.module.ts`, `src/modules/index.ts` | registrar schemas, adaptadores, CQRS, casos de uso y exportar publisher | módulos globales/CQRS | new/modify |
| `AUTHORIZATION_CATALOG`, `AUTHORIZATION_OPERATIONS`, `AUXILIARY_CAPABILITIES_CATALOG`, `AUXILIARY_CAPABILITIES_DERIVATION_CATALOG` | catálogos `src/internal/application/services/authz/*.ts` y subdirectorio `auxiliary-capabilities/` | módulo, permisos y capacidades derivados | seed de roles | modify |
| Traducciones de autorización | i18n `src/internal/infra/i18n/locales/{es,en}/*.json` | nombre de módulo y operaciones | catálogos auth | modify |
| Seed `db:seed:roles` | seed `src/internal/infra/persistence/mongoose/seeds/run-role-seeds.ts` | reconciliar roles existentes | catálogos | reuse |
| Postman y handoff | documentos `docs/icsacv-api.postman_collection.json`, `docs/frontend/in-app-channels-handoff.md` | contratos de consumo | endpoints | modify/new |
| Docs auth e índice | docs `docs/authorization/{feature-permission-catalog,auxiliary-capabilities-mapping}.md`, `.specs/index.md` | reglas vivas y estado | catálogos | modify |

Grupos no aplicables: migración/backfill de datos (`not_applicable`, colecciones nuevas); integración externa (`not_applicable`, ningún canal externo); pruebas automáticas (`not_applicable`, política de validación vigente). Rutas legacy: lookup de usuarios por cliente se conserva. Limpieza diferida: ninguna aprobada. Integrar productores de eventos y chat está fuera del alcance.

## Estrategia de validación

Build y lint enfocado comprueban composición y tipos. Usuario valida manualmente permisos, filtros combinados, altas/edición/archivo/reactivación/borrado y ausencia de fugas entre miembros. El servicio de publicación se revisa por código, ya que esta spec no conecta productores ni expone una ruta HTTP para publicar. El usuario ejecutó el seed y confirmó su salida. No se crearon ni ejecutaron pruebas unitarias, de integración o e2e.
