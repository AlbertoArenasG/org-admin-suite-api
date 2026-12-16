# Progreso

- 2026-12-15: definición, análisis y diseño iniciados con autorización del usuario. Antes de la entrega no había productores de negocio conectados.
- 2026-12-15: Slices 1 y 2 implementadas. `notifications_enabled` inicia apagado; se separó el cursor de lectura por usuario y canal de `in_app_notifications.read_at`; se agregó `PATCH /v1/in-app-channels/:channelId/read`.
- 2026-12-15: Slice 3 implementada. Dos tipos en catálogo y job interno paginado para avisos materializados de servicios a clientes. Clave estable por ocurrencia, escritura condicional del estado y conciliación de próxima fecha. No se ejecutó el job ni se modificó la base de datos.
- 2026-12-15: Slice 4 implementada. Handoff, runbook, catálogo de permisos y colección Postman actualizados. `npm run build`, lint enfocado, `git diff --check` y parseo JSON de Postman completados correctamente. Sin pruebas automatizadas ni validación manual; ambas quedan a cargo del usuario según el alcance autorizado.
- 2026-12-15: El usuario confirmó la validación manual de toda la matriz. Checks completos y spec cerrada.
