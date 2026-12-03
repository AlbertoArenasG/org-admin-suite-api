# Plan

1. Definir contrato y artefactos, revisar compatibilidad de todas las lecturas y marcar definición lista.
2. Incorporar año inmutable y formateo en dominio, mapper y schema; cambiar ambos caminos de creación a contador anual.
3. Actualizar proyecciones ligeras y ordenación por folio; conservar el contrato HTTP de `service_number` y `service_number_display`.
4. Implementar migración dry run/apply para históricos 2026, contador e índices, más documentación viva y Postman si sus ejemplos requieren cambio.
5. Compilar, lint enfocado y revisar diferencias. Entregar comandos de migración; el usuario ejecuta dry run, apply y matriz manual. Cerrar spec solo después de su confirmación.
