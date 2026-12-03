# Diseño técnico

## Contrato

`service_number` permanece entero por año y `service_number_display` permanece cadena. `service_number_year` es campo persistido interno, no se añade a la respuesta. `requested_at` continúa obligatorio en ambas rutas de creación. El contador usa la clave `customer_service_records:<año completo>`, por ejemplo `customer_service_records:2026`, en la transacción existente. Fecha civil ISO evita conversiones de zona al extraer el año.

Los errores, rutas y permisos existentes permanecen. La búsqueda y las respuestas leen el display materializado. La entidad solo lo calcula al crear un registro; al hidratar uno existente conserva `service_number_display` de MongoDB. Ordenar por folio usa año y número con la misma dirección, después el desempate habitual. Las proyecciones ligeras leen el display persistido y no lo derivan del `requested_at` editable.

La migración inspecciona todos los documentos sin filtro de estado. Compara valores esperados, máximo histórico e índices; en apply actualiza año y display mediante driver Mongo sin timestamps, inicializa el contador anual con al menos ese máximo y sustituye el índice único global numérico por uno compuesto. Comprueba integridad después. Reejecución idempotente. No toca auditoría.

Precondición: detener las creaciones y aplicar la migración antes de habilitar el código nuevo con los datos históricos. Los índices se cambian después de materializar; se crea el compuesto antes de retirar el global, y se preserva el índice único del display.

## Registro de Artefactos

| Artefacto | Tipo | Ubicación | Responsabilidad | Dependencias | Estado |
| --- | --- | --- | --- | --- | --- |
| `CustomerServiceRecord` y `formatCustomerServiceRecordServiceNumber` | Entidad y formateo | `src/internal/domain/entities/customer-service-record.entity.ts` | Construir display al crear y conservar el persistido al leer | `serviceNumber`, `serviceNumberYear`, `serviceNumberDisplay` | modify |
| `CustomerServiceRecordProps` | Contrato de dominio | `src/internal/domain/entities/customer-service-record.entity.ts` | Exigir año inmutable de folio | Entidad | modify |
| `customerServiceRecordSequenceKey` | Helper de aplicación | `src/internal/application/use-cases/customer-service-record/customer-service-record.shared.ts` | Nombrar el contador anual para ambos casos de uso | Fecha de solicitud normalizada | modify |
| `CreateCustomerServiceRecordUseCase` | Caso de uso | `src/internal/application/use-cases/customer-service-record/create-customer-service-record.use-case.ts` | Asignar número anual en creación | Contador, fecha normalizada | modify |
| `ConvertServicePackageRecordUseCase` | Caso de uso | `src/internal/application/use-cases/service-package-conversion/convert-service-package-record.use-case.ts` | Asignar por año por cada equipo | Contador, fechas preparadas | modify |
| `CustomerServiceRecordTimelineReadModel` | Puerto | `src/internal/domain/ports/repositories/customer-service-record/customer-service-record-read.repository.ts` | Exponer display persistido a la proyección | Mongoose adapter | modify |
| `CustomerServiceRecordTimelineMapper` | Mapper | `src/internal/application/mappers/customer-service-record/customer-service-record-timeline.mapper.ts` | Trasladar display persistido | Read model | modify |
| `CustomerServiceRecordClientAccessTimelineMapper` | Mapper | `src/internal/application/mappers/customer-service-record-client-access/customer-service-record-client-access-timeline.mapper.ts` | Trasladar display persistido | Read model | modify |
| `MongooseCustomerServiceRecordMapper` | Mapper de infraestructura | `src/internal/infra/persistence/mongoose/mappers/customer-service-record/mongoose-customer-service-record.mapper.ts` | Hidratar y persistir año y display | Schema | modify |
| `CustomerServiceRecordDocument` | Schema | `src/internal/infra/persistence/mongoose/schemas/customer-service-record/customer-service-record.schema.ts` | Persistir año, índice único compuesto | Mongoose | modify |
| `MongooseCustomerServiceRecordReadRepositoryImpl` | Adaptador | `src/internal/infra/persistence/mongoose/repositories/customer-service-record/mongoose-customer-service-record-read.repository.ts` | Proyectar display y ordenar folios | Schema | modify |
| `MongooseCustomerServiceRecordClientAccessReadRepositoryImpl` | Adaptador | `src/internal/infra/persistence/mongoose/repositories/customer-service-record-client-access/mongoose-customer-service-record-client-access-read.repository.ts` | Proyectar display y ordenar folios | Schema | modify |
| `migrate-customer-service-record-yearly-numbers.ts` | Migración | `src/internal/infra/persistence/mongoose/migrations/migrate-customer-service-record-yearly-numbers.ts` | Materializar 2026, contador e índices | Driver Mongo y utilidades de migración | new |
| `migrate-customer-service-record-service-number-display.ts` | Migración histórica | `src/internal/infra/persistence/mongoose/migrations/migrate-customer-service-record-service-number-display.ts` | Mantener formateo histórico autocontenido al cambiar la firma del formateador vigente | Driver Mongo | modify |
| `package.json` | Configuración | `package.json` | Exponer dry run y apply | Migración | modify |
| `docs/frontend/customer-service-record-yearly-number-handoff.md` | Handoff | `docs/frontend/customer-service-record-yearly-number-handoff.md` | Documentar formato y compatibilidad | Contrato HTTP | new |
| `docs/icsacv-api.postman_collection.json` | Colección | `docs/icsacv-api.postman_collection.json` | Actualizar ejemplos de folio existentes cuando aplique | Rutas existentes | modify |

### Grupos sin cambios

- HTTP/API: controllers, request DTO, presenters, guards y envelopes existentes se reutilizan sin modificar; rutas, permiso y shape no cambian.
- Autorización: sin nuevo módulo, permiso, capability ni seed.
- Composición: módulos Nest, CQRS y DI existentes se reutilizan; no se registran providers nuevos.
- Legacy: no hay artefactos legacy nuevos ni limpieza diferida.
- Verificación: build, lint enfocado y revisión estática por agente; dry run/apply y escenarios HTTP manuales por usuario. No se crean pruebas automatizadas.

## Riesgos y validación

| Riesgo | Escenario | Evidencia | Responsable |
| --- | --- | --- | --- |
| Colisión de folio | Creaciones en mismo año y en años distintos | Folios únicos, counters e índices tras apply | Usuario |
| Inconsistencia de lecturas | Fecha de solicitud editada luego de crear | Folio idéntico en detalle, listas y timeline | Usuario |
| Pérdida histórica | Soft deleted y auditoría | Dry run y comparación posterior | Usuario |
| Cambio de contrato | Consumidores de API | Build, Postman y revisión manual | Agente / usuario |
