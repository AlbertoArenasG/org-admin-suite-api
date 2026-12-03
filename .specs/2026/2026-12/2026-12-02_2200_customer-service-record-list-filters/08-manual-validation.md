# Validación manual

El usuario confirmó haber realizado la validación manual el 2 de diciembre de 2026. No se adjuntaron resultados individuales; los checks registran su confirmación general de la matriz.

Ejecutar con usuarios que tengan READ administrativo, READ de facturación y sin cada permiso. Usar registros conocidos con referencias y fechas vigentes; no modificar datos.

- [x] Buscar parcialmente por folio, equipo, modelo, serie y referencias vigentes en ambos listados; verificar que no aparezcan coincidencias de facturas archivadas.
- [x] Aplicar individualmente folio, cliente, contacto, estado operativo, tipo de servicio, los cinco datos de equipo y las tres referencias; combinar dos filtros y comprobar total y paginación.
- [x] Aplicar cada campo de fecha de servicio con solo `_from`, solo `_to` y ambos extremos; comprobar que incluye los límites.
- [x] En facturación, aplicar emisión, entrega de factura, pago estimado y pago real; verificar que el listado expone `issued_at`, `delivered_at`, `estimated_payment_at`, `paid_at` de la facturación vigente.
- [x] Confirmar que facturación muestra únicamente ACTIVE y SUBMITTED/INVOICED, incluso al combinar filtros; administración conserva su alcance ACTIVE.
- [x] Verificar `200` con `data: []` y `pagination.total: 0` sin coincidencias; `400` con formato de fecha inválido; `401` sin token y `403` sin READ del módulo correspondiente.
- [x] Confirmar que los parámetros anteriores de ambos listados siguen funcionando.

