# Diseño técnico: reportes XLSX

Estado: implementado; validación manual confirmada por el usuario de forma general. Equivalencias registradas en `04-decisions.md`.

## Contrato HTTP propuesto

- `GET /v1/customer-service-records/exports/:reportKind`: `customer_service_records.READ`.
- `GET /v1/billing/customer-service-records/exports/:reportKind`: `billing_customer_service_records.READ`.
- `reportKind`: `services` (`2026.xlsx`) o `receivables` (cuentas por cobrar). Valor inválido: 400. Sin credenciales: 401. Sin READ: 403.
- Query: los mismos filtros del listado del módulo. `page`, `limit` e `items_per_page` no limitan la descarga; si se incluyen, se ignoran. El orden es estable por fecha de creación e ID, sin prometer replicar una ordenación visual específica.
- Respuesta 200: binario `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, `Content-Disposition: attachment` con nombre de reporte y fecha. Sin resultados: hoja con cabeceras. No usa envelope JSON porque entrega un archivo.
- Los errores previos al comienzo de la transmisión usan el envelope vigente de la API. Un fallo durante el streaming interrumpe la descarga; no se envía un archivo incompleto como resultado exitoso.
- No se guarda un archivo en S3 ni en MongoDB. Una lectura con cursor y un escritor XLSX con streaming acotan el uso de memoria.

## Datos y límites

- Una fila por registro de servicio; datos de equipos/contactos/complementos múltiples se representan en una misma celda con saltos de línea, conservando el orden del documento. Se excluyen facturas archivadas.
- Las columnas que carecen de fuente actual se omiten respetando el orden relativo de las restantes. No se calculan importes, IVA o totales inexistentes.
- Las fechas son celdas de fecha y no texto cuando hay valor. Un valor textual que empieza como fórmula se trata como texto literal.
- Administración: registros `ACTIVE`. Facturación: `ACTIVE` y `SUBMITTED` o `INVOICED`. La consulta usa exactamente la construcción de filtros del listado correspondiente para evitar desajustes.
- En cuentas por cobrar «Número» es `serviceNumberDisplay`; «Observaciones» recoge comentarios de facturación solo en la ruta del módulo de facturación. La ruta administrativa conserva la cabecera con celdas vacías. Se omite «Columna12» de servicios.

### Correspondencias ya comprobadas en el modelo

| Columna del archivo | Dato vigente de la entidad |
| --- | --- |
| Registro / folio | `serviceNumberDisplay` |
| Cliente, Contacto | `customer.customerName`, `customer.users[].name` |
| Estatus de servicio, Tipo de servicio | `operationalStatus`, `serviceTypeName` |
| Fecha de salida | `provider.deliveredToProviderAt` |
| Fecha estimada de entrega, Fecha de entrega real | `customerDelivery.estimatedDeliveryAt`, `customerDelivery.deliveredToCustomerAt` |
| Equipo, ID Equipo / Clave, Marca, Modelo, Serie | `assets[].name`, `.identifier`, `.brand`, `.model`, `.serialNumber` |
| Cotización, Orden de compra, Factura | referencias vigentes de `quotation`, `purchaseOrder`, `invoice` |
| Estatus de factura, Fecha de pago factura | `billing.invoiceStatus`, `billing.paidAt` |
| Proveedor | `provider.providerName` |
| Fecha y Fecha entrega de CxC | `billing.issuedAt`, `billing.deliveredAt` |
| Fecha estimada de pago | `billing.estimatedPaymentAt`, sin recalcular plazo fijo de 120 días |
| Complemento de pago | `invoice.paymentComplements[].referenceNumber` |

La columna «Fecha de pago o cancelación» solo dispone de `billing.paidAt` para pagos. No existe una fecha de cancelación; el título final debe reflejar el dato real. Tampoco se puede rellenar «Monto», «IVA» o «Total» porque la entidad no conserva importes.

## Registro de Artefactos

| Artefacto | Tipo | Ubicación | Responsabilidad | Dependencias | Estado |
| --- | --- | --- | --- | --- | --- |
| `CustomerServiceRecord`, `BillingRecordArchive` | entidades | `src/internal/domain/entities/` | Proveer datos vigentes; excluir archivo histórico del reporte | Modelo actual | reuse |
| `ICustomerServiceRecordReadRepository` | puerto | `src/internal/domain/ports/repositories/customer-service-record/customer-service-record-read.repository.ts` | Lectura secuencial de todas las coincidencias administrativas | `FindCustomerServiceRecordsParams` | modify |
| `IBillingCustomerServiceRecordReadRepository` | puerto | `src/internal/domain/ports/repositories/customer-service-record-billing/billing-customer-service-record-read.repository.ts` | Lectura secuencial de coincidencias visibles para facturación | `FindBillingCustomerServiceRecordsParams` | modify |
| `IBillingRecordCommentRepository` | puerto | `src/internal/domain/ports/repositories/customer-service-record-billing/billing-record-comment.repository.ts` | Obtener comentarios para lotes de registros en facturación | `BillingRecordComment` | modify |
| `CustomerServiceRecordReportItemDto` | DTO de aplicación | `src/internal/application/dto/customer-service-record-report-item.dto.ts` | Transportar registro y comentarios autorizados al escritor | `CustomerServiceRecord` | new |
| `ExportCustomerServiceRecordsUseCase` | caso de uso | `src/internal/application/use-cases/customer-service-record/export-customer-service-records.use-case.ts` | Coordinar lectura de registros administrativos | Puerto de lectura administrativo | new |
| `ExportBillingCustomerServiceRecordsUseCase` | caso de uso | `src/internal/application/use-cases/customer-service-record-billing/export-billing-customer-service-records.use-case.ts` | Coordinar lectura de registros visibles para facturación | Puerto de lectura de facturación | new |
| `ExportCustomerServiceRecordsQuery` y handler | query y handler | `src/internal/infra/cqrs/queries/customer-service-record/customer-service-record.queries.ts` | Delegar la consulta administrativa al caso de uso | Caso de uso administrativo | modify |
| `ExportBillingCustomerServiceRecordsQuery` y handler | query y handler | `src/internal/infra/cqrs/queries/customer-service-record-billing/billing-customer-service-record.queries.ts` | Delegar la consulta de facturación al caso de uso | Caso de uso de facturación | modify |
| `MongooseCustomerServiceRecordReadRepositoryImpl` | adaptador | `src/internal/infra/persistence/mongoose/repositories/customer-service-record/mongoose-customer-service-record-read.repository.ts` | Reutilizar `buildFilter` en cursor de exportación | Modelo Mongoose | modify |
| `MongooseBillingCustomerServiceRecordReadRepositoryImpl` | adaptador | `src/internal/infra/persistence/mongoose/repositories/customer-service-record-billing/mongoose-billing-customer-service-record-read.repository.ts` | Reutilizar filtro del listado en cursor de exportación | Modelo Mongoose | modify |
| `MongooseBillingRecordCommentRepositoryImpl` | adaptador | `src/internal/infra/persistence/mongoose/repositories/customer-service-record-billing/mongoose-billing-record-comment.repository.ts` | Obtener comentarios de varios registros con una consulta por lote | Modelo Mongoose de comentarios | modify |
| `CustomerServiceRecordReportColumns` | mapper | `src/internal/infra/reports/customer-service-record-report-columns.ts` | Definir columnas, orden y extracción de celdas de ambos reportes | Entidad de dominio; decisiones de columnas | new |
| `CustomerServiceRecordXlsxService` | adaptador | `src/internal/infra/reports/customer-service-record-xlsx.service.ts` | Escribir XLSX al vuelo y producir stream descargable | ExcelJS; mapper de columnas | new |
| `GetCustomerServiceRecordsRequestDto`, `GetBillingCustomerServiceRecordsRequestDto` | DTOs HTTP | `src/internal/infra/api/dto/customer-service-record/customer-service-record.request.dto.ts`; `src/internal/infra/api/dto/customer-service-record-billing/billing-customer-service-record.request.dto.ts` | Validar los filtros existentes también en exportación | DTOs actuales | reuse |
| `CustomerServiceRecordReportKindRequestDto` | DTO HTTP | `src/internal/infra/api/dto/customer-service-record/customer-service-record-report.request.dto.ts` | Validar `services` o `receivables` | `class-validator` | new |
| `CustomerServiceRecordController` | controlador | `src/internal/infra/api/controllers/customer-service-record/customer-service-record.controller.ts` | Autenticar, autorizar y entregar XLSX administrativo | QueryBus; servicio XLSX | modify |
| `BillingCustomerServiceRecordController` | controlador | `src/internal/infra/api/controllers/customer-service-record-billing/billing-customer-service-record.controller.ts` | Autenticar, autorizar y entregar XLSX de facturación | QueryBus; servicio XLSX | modify |
| `GlobalCqrsModule` | módulo DI | `src/modules/global-cqrs.module.ts` | Registrar handlers nuevos | Queries y handlers | modify |
| `GlobalHttpModule` | módulo DI | `src/modules/global-http.module.ts` | Registrar el servicio XLSX que consumen ambos controladores | `CustomerServiceRecordXlsxService` | modify |
| Índices de exportación | barrel exports | `src/internal/application/use-cases/customer-service-record/index.ts`; `src/internal/application/use-cases/customer-service-record-billing/index.ts`; `src/internal/infra/cqrs/queries/index.ts` y subíndices | Exponer clases nuevas en DI | Clases nuevas | modify |
| `exceljs` | dependencia | `package.json`, `package-lock.json` | Serializar XLSX en streaming | npm | new |
| Handoff de reportes | contrato vivo | `docs/frontend/customer-service-record-xlsx-reports-handoff.md` | Informar a frontend filtros, permisos, binario y columnas | Contrato HTTP | new |
| Colección Postman | solicitudes guardadas | `docs/icsacv-api.postman_collection.json` | Cuatro solicitudes de descarga con ejemplos de respuesta | Contrato HTTP | modify |
| Migración, seed, nuevo permiso, cambio de entidad | no aplica | N/A | El reporte es solo de lectura y usa campos/permisos existentes | N/A | not_applicable |
| Pruebas automatizadas | no aplica | N/A | El usuario pidió validación manual; se usa build y lint enfocado | Política vigente | not_applicable |

## Contrato e Impacto Entre Repositorios

- Consumidor: `org-admin-suite-frontend`, vistas administrativa y de facturación. Contrato anterior: solo listados paginados en JSON. Contrato nuevo: dos rutas de exportación por módulo con los mismos filtros y permisos READ, respuesta binaria. Los listados existentes no cambian. La integración UI corresponde a una spec posterior.
- Documentación obligatoria: `docs/frontend/customer-service-record-xlsx-reports-handoff.md` y `docs/icsacv-api.postman_collection.json`, en la slice de endpoint. Responsable de validación HTTP/manual: usuario.

## Validación según riesgo

| Riesgo | Escenario | Evidencia esperada | Responsable |
| --- | --- | --- | --- |
| Alcance de permisos | Sesión ausente y rol sin READ en cada módulo | 401/403, sin libro | Usuario |
| Filtros y alcance | Filtros idénticos al listado, varias páginas, no enviados en facturación | Filas completas y sin fuga de registros | Usuario |
| Datos/orden | Comparar cabeceras y varias filas contra referencias | Orden y fuentes aprobados; una fila por registro | Usuario |
| Archivo y memoria | Descargar conjuntos pequeños y grandes | XLSX abre; no se persisten copias | Usuario |
| Compilación | API con clases nuevas registradas | `npm run build` y lint enfocado | Agente |
