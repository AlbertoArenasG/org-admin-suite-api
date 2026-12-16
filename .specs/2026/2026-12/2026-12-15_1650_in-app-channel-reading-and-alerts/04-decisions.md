# Decisiones

- La lectura de entradas es por usuario y canal. Se reconoce el historial visible al abrir el canal, sin seguimiento del viewport. Entradas posteriores siguen pendientes.
- La campanita conserva `read_at` independiente. Abrir canal también reconoce avisos de las ocurrencias ya presentes; marcar avisos desde la campanita no modifica el canal.
- `notifications_enabled` es una opción global del canal, inicialmente apagada. No se añaden preferencias personales.
- La posición de lectura vive en `in_app_channel_reads`, separada del documento del canal para evitar modificar `updatedAt` del canal o sobrescribir posiciones al editar miembros.
- La autorización de lectura personal requiere membresía activa. `VIEW_ALL` conserva lectura administrativa sin marcar pendientes.
- La ausencia histórica de `notifications_enabled` representa `false`; Mongoose aplica el valor predeterminado y el mapper lo normaliza. Antes de esta entrega no había productor de eventos conectado, así que no hay notificaciones históricas que migrar.
- El primer productor se basa en los eventos ya materializados de servicios a clientes. Usa dos códigos estables, uno por compromiso; no configura destinatarios nuevos ni envía correos. Procesa fechas pendientes hasta hoy, incluidos avisos pasados, y no agrega reglas especiales para descartarlos. El contenido y origen de cada entrada se derivan del registro. El identificador de ocurrencia incorpora registro, compromiso, regla y fecha.
