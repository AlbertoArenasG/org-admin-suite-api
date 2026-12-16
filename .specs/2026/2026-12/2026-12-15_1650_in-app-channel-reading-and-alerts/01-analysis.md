# Análisis

- `in_app_notifications.read_at` hoy gobierna la campanita y los conteos de canal. El listado de entradas obtiene `read_at` de la notificación.
- `PublishInAppEntryService` creaba notificaciones para todos los miembros; el catálogo de eventos estaba vacío y no había productores.
- El canal tiene miembros con `visible_from` y estado `ACTIVE/ARCHIVED/DELETED`. `VIEW_ALL` permite consultar sin membresía, pero no debe crear lectura personal.
- El cambio requiere persistencia de posición de lectura independiente. Una colección por usuario/canal evita escrituras del canal en cada apertura y conflictos con edición de miembros.
- No hay datos de avisos de negocio previos porque no hay productores; los canales que ya existan interpretan la opción ausente como apagada. No se requiere backfill ni seed.
- Los avisos de servicios a clientes ya se materializan con fechas, estado y regla. El nuevo job toma esas ocurrencias pendientes hasta hoy en Ciudad de México y las entrega al publicador; el materializador existente conserva los estados procesados.
