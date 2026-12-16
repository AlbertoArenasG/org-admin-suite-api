# Diseño técnico

## Contrato

- `POST /v1/in-app-channels`: acepta `notifications_enabled?: boolean` (default `false`). `PATCH /v1/in-app-channels/:channelId`: acepta el mismo campo opcional; omitirlo conserva el valor. Presenter lo devuelve siempre.
- `PATCH /v1/in-app-channels/:channelId/read`: JWT y membresía de canal activo; sin body. Reconoce entradas existentes y avisos vinculados; devuelve `{channel_id, read_at}` con envelope. 401/403/404 según acceso.
- `GET /v1/in-app-channels/unread-counts`: conserva `[{channel_id,count}]`, ahora computado desde entradas visibles y posición personal, independiente de avisos.
- `GET /v1/in-app-channels/:channelId/entries`: conserva `read_at`, derivado de lectura del canal y no de avisos. Para `VIEW_ALL` sin membresía permanece `null`.
- `GET /v1/in-app-notifications` y `PATCH /v1/in-app-notifications/:id/read` conservan contrato y solo afectan la campanita.
- `GET /v1/in-app-event-types/options` ofrece los códigos `CUSTOMER_SERVICE_RECORD_CUSTOMER_DELIVERY_DUE` y `CUSTOMER_SERVICE_RECORD_PROVIDER_RETURN_DUE`.
- `POST /v1/internal-jobs/customer-service-records/notifications/process` usa `INTERNAL_JOBS_TOKEN`, body `{cursor?: string}` y respuesta con `processed_records`, `triggered_events`, `published_entries`, `next_cursor`, `duration_ms`. Lotes de 100 y fecha de hoy en Ciudad de México.

## Persistencia y concurrencia

`in_app_channel_reads`: clave única `(user_id,channel_id)`, `read_at` UTC. Upsert monotónico por `$max`, sin modificar canal. Conteo de entradas creadas después de `read_at` y desde `visible_from` de la membresía actual. Se filtran canales activos. El reconocimiento de avisos usa las ocurrencias de las entradas visibles ya existentes en el canal; deduplicación de aviso por usuario/ocurrencia existente.

`notifications_enabled` es booleano del canal con default `false`; un canal sin campo se interpreta apagado. No hay backfill ni migración para esta propiedad opcional. La colección de lecturas es nueva y empieza vacía. Ninguna operación modifica auditoría de registros previos.

El job consulta registros operativos con `next_trigger_date` vencida, recorre sus eventos materializados `PENDING` hasta hoy y publica cada ocurrencia con clave determinista `(recordId, commitment, sourceRuleId, triggerDate)`. El publicador hace upsert por `(channelId, occurrenceId)`, de modo que reintentos no duplican entradas. Después de publicar en al menos un canal, el repositorio marca condicionalmente el evento `TRIGGERED` y registra `triggered_at`; al terminar cada compromiso concilia `next_trigger_date` desde los eventos pendientes actuales. Esa conciliación también repara una ejecución anterior interrumpida después de marcar un evento. No cambia `updatedAt` ni `updatedBy` del registro. Si no hay canal o la publicación falla, el evento permanece `PENDING` para reintento. El job usa lock independiente y cursor como los jobs existentes. No añade un scheduler.

## Contrato e Impacto Entre Repositorios

Consumidor: futuro frontend de canales. El backend anterior ligaba `read_at` de entradas y conteo a notificaciones. El nuevo contrato conserva nombres y cambia esa semántica; añade el booleano y `PATCH .../read`. El frontend llamará la mutación al abrir un canal, mantendrá la campanita separada y no calculará enlaces desde el backend. Responsable de validar el flujo HTTP: usuario. Documento vivo: `docs/frontend/in-app-channels-handoff.md`.

## Registro de Artefactos

| Artefacto | Tipo | Ubicación | Responsabilidad y dependencias | Estado |
| --- | --- | --- | --- | --- |
| `InAppChannel`, `InAppChannelProps` | entidad | `src/internal/domain/entities/in-app-channel/in-app-channel.entity.ts` | opción de avisos y actualización; sin infra | modify |
| `IInAppChannelReadRepository` | puerto | `src/internal/domain/ports/repositories/in-app-channel/in-app-channel-read.repository.ts` | posición y conteos personales | new |
| `IInAppNotificationRepository` | puerto | `src/internal/domain/ports/repositories/in-app-channel/in-app-notification.repository.ts` | reconocer avisos vinculados a canal | modify |
| `CreateInAppChannelUseCase`, `UpdateInAppChannelUseCase` | casos de uso | `src/internal/application/use-cases/in-app-channel/` | opción de avisos | modify |
| `ReadInAppChannelUseCase` | caso de uso | `src/internal/application/use-cases/in-app-channel/read-in-app-channel.use-case.ts` | autorización y lectura personal | new |
| `ListInAppEntriesUseCase`, `GetInAppUnreadCountsUseCase` | casos de uso | `src/internal/application/use-cases/in-app-channel/` | lectura del canal y conteo | modify |
| `PublishInAppEntryService` | servicio | `src/internal/application/services/in-app-channel/publish-in-app-entry.service.ts` | avisar solo si el canal lo pide | modify |
| `MongooseInAppChannelReadRepository` | repositorio | `src/internal/infra/persistence/mongoose/repositories/in-app-channel/mongoose-in-app-channel-read.repository.ts` | upsert monotónico y agregación de conteos | new |
| `MongooseInAppNotificationRepository` | repositorio | `src/internal/infra/persistence/mongoose/repositories/in-app-channel/mongoose-in-app-notification.repository.ts` | reconocer avisos de ocurrencias visibles | modify |
| `InAppChannelReadDocument`, schema | schema | `src/internal/infra/persistence/mongoose/schemas/in-app-channel/in-app-channel-read.schema.ts` | nueva colección e índice único | new |
| Índice de ocurrencia de entrada | schema | `src/internal/infra/persistence/mongoose/schemas/in-app-channel/in-app-channel-entry.schema.ts` | consulta de avisos por ocurrencia | modify |
| `InAppChannelDocument`, schema | schema | `src/internal/infra/persistence/mongoose/schemas/in-app-channel/in-app-channel.schema.ts` | opción de avisos | modify |
| `MongooseInAppChannelRepository` | repositorio | `src/internal/infra/persistence/mongoose/repositories/in-app-channel/mongoose-in-app-channel.repository.ts` | mapear opción | modify |
| `InAppChannelController`, DTO y presenter | HTTP | `src/internal/infra/api/controllers/in-app-channel/in-app-channel.controller.ts`, `src/internal/infra/api/dto/in-app-channel/in-app-channel.request.dto.ts`, `src/internal/infra/api/presenters/in-app-channel/in-app-channel.presenter.ts` | nuevo PATCH y contrato de opción | modify |
| `ReadInAppChannelCommand`, handler | CQRS | `src/internal/infra/cqrs/commands/in-app-channel/in-app-channel.commands.ts` | delegar al caso de uso | modify |
| `InAppChannelsModule`, `schemas.config`, schema index | composición | `src/modules/in-app-channels.module.ts`, `src/internal/infra/persistence/mongoose/schemas/schemas.config.ts`, `src/internal/infra/persistence/mongoose/schemas/in-app-channel/index.ts` | registrar puerto, caso de uso, handler y schema | modify |
| `ProcessCustomerServiceRecordNotificationEventsUseCase` | caso de uso | `src/internal/application/use-cases/customer-service-record-notifications/process-customer-service-record-notification-events.use-case.ts` | procesar avisos pendientes por lotes con lock y publicación | new |
| Catálogo de eventos | catálogo | `src/internal/application/services/in-app-channel/in-app-event-type.catalog.ts` | códigos de entrega y proveedor | modify |
| `CustomerServiceRecordNotificationEventsController`, DTO y handler | HTTP/CQRS | `src/internal/infra/api/controllers/internal-jobs/customer-service-record-notification-events.controller.ts`, `src/internal/infra/api/dto/internal-jobs/process-customer-service-record-notification-events.request.dto.ts`, `src/internal/infra/cqrs/commands/internal-jobs/process-customer-service-record-notification-events.handler.ts` | endpoint con token interno | new |
| `CustomerServiceRecordNotificationsModule` | composición | `src/modules/customer-service-record-notifications.module.ts`, `src/modules/index.ts` | registrar job y consumir publicador compartido | new/modify |
| Repositorios y esquema de servicio | puertos y Mongoose | `src/internal/domain/ports/repositories/customer-service-record/`, `src/internal/infra/persistence/mongoose/repositories/customer-service-record/`, `src/internal/infra/persistence/mongoose/schemas/customer-service-record/customer-service-record.schema.ts` | buscar vencidos con índices, marcar evento condicionalmente y conciliar próxima fecha | modify |
| Permisos, capabilities y seed | autorización | catálogos vigentes | se reutilizan `UPDATE`, JWT y membresía, sin nuevas operaciones | reuse |
| Migración | persistencia | no aplica | colección de lecturas nueva y opción con default apagado | not_applicable |
| Verificación | validación | `03-task-list.md`, `08-manual-validation.md` | build, lint enfocado, validación manual del usuario | new |
| Handoff, runbook y Postman | documentación | `docs/frontend/in-app-channels-handoff.md`, `docs/runbooks/internal-jobs.md`, `docs/icsacv-api.postman_collection.json` | contrato nuevo y cambiado | modify |

El endpoint nuevo se coloca antes de `PATCH :channelId`; solo invoca el handler. No hay controlador legacy a retirar ni limpieza diferida dentro de esta spec.
