# Reportes XLSX de registros de servicio

**Estado:** Implementado en backend; validación manual pendiente.
**Spec:** [Reportes XLSX](../../.specs/2026/2026-12/2026-12-03_1645_customer-service-record-xlsx-reports/00-definition.md).

## Rutas y permisos

| Módulo | Ruta | Permiso |
| --- | --- | --- |
| Administración | `GET /v1/customer-service-records/exports/{reportKind}` | `customer_service_records:READ` |
| Facturación | `GET /v1/billing/customer-service-records/exports/{reportKind}` | `billing_customer_service_records:READ` |

`reportKind` admite `services` y `receivables`. Cada módulo ofrece ambos formatos. El usuario sin sesión recibe 401; sin READ del módulo de la ruta, 403; formato o filtro inválido, 400. No se añade permiso ni capability nueva.

Enviar los mismos parámetros de búsqueda y filtros que al GET del listado de ese módulo. Las fechas aceptan extremos `_from` y `_to`, incluso solo uno. `page`, `limit` e `items_per_page` no limitan la exportación, aunque se incluyan. El archivo contiene todas las coincidencias en orden estable de creación descendente e ID ascendente. La exportación administrativa incluye registros activos; la de facturación solo activos y estados `SUBMITTED` o `INVOICED`. Los filtros adicionales de fechas `billing_*` solo pertenecen a facturación. Ver [contrato de filtros](./customer-service-record-list-filters-handoff.md).

## Respuesta

`200` devuelve bytes XLSX con `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, `Content-Disposition: attachment` y `Cache-Control: no-store`. No usa envelope JSON. Con cero coincidencias entrega un XLSX con cabeceras, sin filas. El frontend debe tratar la respuesta como blob y descargarla con el nombre de `Content-Disposition`; el error sí usa el tratamiento habitual de la API. El servidor no conserva copia del reporte.

Los nombres de descarga son `servicios-AAAA-MM-DD.xlsx` y `cuentas-por-cobrar-AAAA-MM-DD.xlsx` en administración; en facturación agregan `-facturacion` antes de la fecha. La fila de encabezados tiene mayor altura, texto ajustado, fondo oscuro y borde inferior para facilitar la lectura; el orden y los valores de las columnas no cambian. Cuando CORS no expone `Content-Disposition`, el frontend usa el mismo patrón como nombre alternativo.

`services` conserva el orden de columnas existentes en `2026.xlsx`, omitiendo la columna auxiliar sin equivalencia `Columna12`. `receivables` conserva el orden relativo de columnas con dato disponible en `Ejemplo pago facturas- Cuentas por cobrar.xlsx`; omite planta, importes, IVA, total, fecha de correo LLC, cancelaciones Edicom y nota de crédito. «Número» es el folio visible del registro. «Fecha estimada de pago» usa la fecha ya calculada en el registro y nunca supone un plazo fijo. «Fecha de pago o cancelación» se llama «Fecha de pago», pues no existe fecha de cancelación. Solo se leen factura y complementos vigentes.

La columna «Observaciones» de `receivables` contiene comentarios de facturación en la ruta de facturación. En la ruta administrativa se entrega vacía para conservar el formato sin exponer comentarios reservados al módulo de facturación. Las observaciones técnicas del registro solo se incluyen en el formato `services`.

Los libros representan un registro por fila. Si tiene varios equipos, contactos o complementos, sus valores se unen con salto de línea dentro de la celda correspondiente. Las fechas se escriben como fechas de Excel; los textos que podrían interpretarse como fórmulas se escriben como texto literal.
