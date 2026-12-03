# Contrato de filtros: registros de servicio a clientes

**Fecha:** 2026-12-02  
**Estado:** Implementación backend; validación manual pendiente.  
**Spec:** [Filtros de registros](../../.specs/2026/2026-12/2026-12-02_2200_customer-service-record-list-filters/00-definition.md).

## Rutas y acceso

| Ruta | Permiso | Visibilidad |
| --- | --- | --- |
| `GET /v1/customer-service-records` | `customer_service_records:READ` | Solo ACTIVE. |
| `GET /v1/billing/customer-service-records` | `billing_customer_service_records:READ` | Solo ACTIVE y SUBMITTED/INVOICED. |

Ambas conservan Bearer JWT, paginación, envelope y parámetros anteriores. Sin autenticación: 401; sin READ del módulo: 403. Parámetros inválidos: 400 del pipeline de validación. Ninguna ruta obtiene facturas archivadas.

## Parámetros

Ambos listados aceptan `search` y los filtros individuales opcionales `service_number_display`, `asset_name`, `asset_identifier`, `asset_brand`, `asset_model`, `asset_serial_number`, `quotation_reference_number`, `purchase_order_reference_number`, `invoice_reference_number`. Son búsquedas parciales sin distinguir mayúsculas ni acentos. La búsqueda global cubre folio, tipo de servicio, cliente, proveedor, nombre, identificador, marca, modelo y serie de equipo, y las tres referencias vigentes. Los filtros individuales se combinan entre sí y con `search` mediante AND; dentro de `search` se usa OR.

Ambos aceptan `operational_status`, `service_type_code`, `customer_id`, `customer_user_id`; el filtro `billing_status` ya existía en ambos. Catálogos por código o ID; `customer_user_id` busca usuarios vinculados al registro. Administración mantiene `provider_id` y `has_provider`. Facturación restringe `billing_status` a SUBMITTED o INVOICED incluso si se omite el parámetro.

Cada fecha admite sufijos `_from` y `_to` opcionales, inclusivos, con formato `YYYY-MM-DD`; puede enviarse solo un extremo. Campos de fecha en ambos GET: `requested_at`, `received_at`, `estimated_customer_delivery_at`, `provider_estimated_return_at`, `delivered_to_provider_at`, `returned_from_provider_at`, `delivered_to_customer_at`. Adicionales del GET de facturación: `billing_issued_at`, `billing_delivered_at`, `billing_estimated_payment_at`, `billing_paid_at`. Las cuatro fechas de `billing_*` se toman de la factura/facturación vigente.

Ejemplo: `GET /v1/billing/customer-service-records?customer_id=...&invoice_reference_number=A4131&billing_issued_at_from=2026-11-01&billing_issued_at_to=2026-11-30&page=1&limit=10`.

## Respuesta de facturación

La fila conserva proveedor, cliente, contacto, equipo y fechas de servicio existentes. Añade `issued_at`, `delivered_at` y `paid_at` (`string | null`), junto a `estimated_payment_at` existente. El detalle conserva el objeto `billing` vigente. Un resultado sin coincidencias devuelve `data: []` y `pagination.total: 0`.

La interfaz administrativa y la de facturación podrán usar el mismo patrón de selector de Período, con opciones apropiadas para cada vista. La integración visual pertenece a una spec frontend posterior. La exportación de reportes también queda fuera de esta iniciativa.
