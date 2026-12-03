# Análisis

- El listado administrativo ya acepta `search`, IDs de cliente/contacto, estado operativo, tipo de servicio y cuatro períodos; la búsqueda actual omite modelo, serie y referencias.
- El listado de facturación solo acepta `search` y `billing_status`, pero su presenter ya devuelve proveedor, cliente, contacto, equipo y fechas de servicio. Solo expone `estimated_payment_at` de las fechas de facturación.
- `customer_delivery`, `provider`, `billing`, `quotation`, `purchase_order` e `invoice` actuales contienen los datos a consultar. Las facturas archivadas viven aparte y no entran a la consulta.
- Las búsquedas parciales con regex siguen el patrón actual y pueden requerir estrategia distinta si aumenta significativamente el volumen; esta spec no redefine búsqueda ni índices sin evidencia de ese problema.
- Consumidor frontend: requerirá adaptar estado de filtros y UI en una spec posterior. La compatibilidad es aditiva.
