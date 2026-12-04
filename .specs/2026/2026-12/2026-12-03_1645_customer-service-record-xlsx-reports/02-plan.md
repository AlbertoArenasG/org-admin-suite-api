# Plan

1. Cerrar equivalencias de las tres columnas ambiguas y registrar el contrato final.
2. Implementar lectura de exportación por módulo con los filtros y alcance existentes, en cursor para no cargar todos los registros a la vez.
3. Crear consultas CQRS y casos de uso separados para administración y facturación. Compartir solo el mapeo de columnas y la escritura XLSX.
4. Entregar los dos formatos desde una ruta de exportación en cada módulo, con guard READ, contenido XLSX y nombre de archivo. Conservar los GET actuales.
5. Actualizar handoff, Postman y documentación viva; ejecutar build y lint enfocado. Dejar al usuario los escenarios manuales.
