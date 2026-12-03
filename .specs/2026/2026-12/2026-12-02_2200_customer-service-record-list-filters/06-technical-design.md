# Diseño técnico

## Contrato

Se agregan a ambos GET los parámetros opcionales `service_number_display`, `asset_name`, `asset_identifier`, `asset_brand`, `asset_model`, `asset_serial_number`, `quotation_reference_number`, `purchase_order_reference_number`, `invoice_reference_number`. Facturación incorpora además `operational_status`, `service_type_code`, `customer_id` y `customer_user_id` que administración ya acepta. `search` se amplía a modelo, serie y las tres referencias vigentes.

Se conservan períodos administrativos existentes. Ambos GET aceptan `delivered_to_provider_at_from/to`, `returned_from_provider_at_from/to` y `delivered_to_customer_at_from/to`; facturación también recibe los cuatro períodos administrativos existentes y `billing_issued_at_from/to`, `billing_delivered_at_from/to`, `billing_estimated_payment_at_from/to`, `billing_paid_at_from/to`. El listado de facturación suma `issued_at`, `delivered_at`, `paid_at` junto a su `estimated_payment_at` actual.

La consulta combina condiciones estructuradas con AND y alternativas de `search` con OR. El único objeto de factura consultado es `invoice` actual; fechas proceden de `billing` actual. Los DTO HTTP validan formatos; query/handler y casos de uso existentes delegan; los repositorios traducen a Mongo; presenters preservan envelope y localización.

## Registro de Artefactos

| Artefacto | Tipo | Ubicación | Responsabilidad | Dependencias | Estado |
| --- | --- | --- | --- | --- | --- |
| `GetCustomerServiceRecordsRequestDto` | request DTO | `src/internal/infra/api/dto/customer-service-record/customer-service-record.request.dto.ts` | Validar y mapear filtros nuevos | DTO aplicación | modify |
| `GetCustomerServiceRecordsDto` | DTO aplicación | `src/internal/application/dto/customer-service-record/customer-service-record.dto.ts` | Transportar filtros de consulta | tipos de dominio | modify |
| `FindCustomerServiceRecordsParams` | puerto | `src/internal/domain/ports/repositories/customer-service-record/customer-service-record-read.repository.ts` | Definir filtros de lectura | entidad | modify |
| `MongooseCustomerServiceRecordReadRepositoryImpl` | adaptador | `src/internal/infra/persistence/mongoose/repositories/customer-service-record/mongoose-customer-service-record-read.repository.ts` | Aplicar filtros y búsqueda | Mongoose, puerto | modify |
| `GetBillingCustomerServiceRecordsRequestDto` | request DTO | `src/internal/infra/api/dto/customer-service-record-billing/billing-customer-service-record.request.dto.ts` | Validar y mapear filtros | DTO aplicación | modify |
| `FindBillingCustomerServiceRecordsParams` | puerto y DTO aplicación alias | `src/internal/domain/ports/repositories/customer-service-record-billing/billing-customer-service-record-read.repository.ts` | Definir filtros de lectura | entidad | modify |
| `MongooseBillingCustomerServiceRecordReadRepositoryImpl` | adaptador | `src/internal/infra/persistence/mongoose/repositories/customer-service-record-billing/mongoose-billing-customer-service-record-read.repository.ts` | Aplicar filtros preservando visibilidad | Mongoose, puerto | modify |
| `BillingCustomerServiceRecordPresenter` | presenter | `src/internal/infra/api/presenters/customer-service-record-billing/billing-customer-service-record.presenter.ts` | Exponer fechas vigentes en lista | DTO de vista, i18n | modify |
| `GET /v1/customer-service-records` | endpoint | `src/internal/infra/api/controllers/customer-service-record/customer-service-record.controller.ts` | Consulta admin, READ existente; antes de `:recordId` | QueryBus, presenter | reuse |
| `GET /v1/billing/customer-service-records` | endpoint | `src/internal/infra/api/controllers/customer-service-record-billing/billing-customer-service-record.controller.ts` | Consulta billing, READ existente; antes de `:recordId` | QueryBus, presenter | reuse |
| Casos de uso, queries y handlers de listado existentes | orquestación | carpetas `src/internal/application/use-cases/` y `src/internal/infra/cqrs/queries/` de cada módulo | Delegar parámetros sin lógica de filtro | puertos | reuse |
| Entidad, esquema, migración e índices | persistencia | entidad y schema actuales | Campos existentes; sin cambios de datos | Mongo | not_applicable |
| Permisos, roles, seed, capabilities y DI | autorización/composición | módulos actuales | READ existente; sin cambio | guards | not_applicable |
| `docs/frontend/customer-service-record-billing-handoff.md` | contrato frontend | `docs/frontend/` | Enlazar el contrato actualizado y corregir la proyección de lista | endpoints | modify |
| `docs/frontend/customer-service-record-list-filters-handoff.md` | contrato frontend | `docs/frontend/` | Publicar parámetros y respuesta de ambos módulos | endpoints | create |
| `docs/icsacv-api.postman_collection.json` | Postman | `docs/` | Ejemplificar ambos GET y errores | contrato HTTP | modify |
| Build, lint enfocado y matriz manual | verificación | `03-task-list.md` y `05-progress.md` | Evidenciar ejecución y cierre | usuario para manual | modify |

## Contrato e Impacto Entre Repositorios

El frontend administrativo y el de facturación consumen estos GET. Los parámetros y tres campos de respuesta son aditivos; consultas actuales siguen válidas. El backend actualizará handoff y Postman antes de cerrar las slices. El usuario validará manualmente. La UI se implementará en spec frontend independiente.

## Riesgos y verificación

Validar manualmente filtros combinados, ausencia de datos, búsquedas parciales, rangos abiertos, fechas inválidas, alcance de facturación, paginación, 401 y 403. Build y lint enfocado verifican tipado y forma; no sustituyen validación HTTP. No se ejecutan pruebas automatizadas por iniciativa propia.
