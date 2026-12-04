# Decisiones

- 2026-12-03: Se exportan dos formatos en ambos módulos. Cada módulo conserva su permiso READ, filtros y alcance de lectura.
- 2026-12-03: Las columnas sin campo equivalente en el modelo se omiten; no se inventan datos ni fórmulas monetarias.
- 2026-12-03: Se usa la factura vigente. No se mezclan revisiones archivadas.
- 2026-12-03: Se genera el XLSX al vuelo en backend, sin copia persistente. La salida binaria no usa el envelope JSON.
- 2026-12-03: Por autorización del usuario para continuar, «Número» es el folio visible; «Columna12» se omite. «Observaciones» de cuentas por cobrar son comentarios de facturación, restringidos a ese módulo; en la exportación administrativa la columna queda vacía.
