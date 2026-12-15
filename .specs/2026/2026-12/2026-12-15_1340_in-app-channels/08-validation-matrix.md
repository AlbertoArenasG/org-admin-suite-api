# Matriz de validación manual

Responsable: usuario. El usuario confirmó la validación manual del alcance de esta spec el 15 de diciembre de 2026; no proporcionó resultados individuales. Seed de roles aplicado. El catálogo de eventos empieza vacío y esta spec no conecta productores.

- [x] `db:seed:roles:dry-run` sin anomalías y `db:seed:roles` aplicado: 2 roles de sistema actualizados; 5 personalizados sin cambios.
- [x] Catálogo y capacidades auxiliares visibles según los roles. Confirmación general del usuario.
- [x] Usuarios autorizados crean y editan canales vacíos y con miembros internos/externos; nombres vacíos, miembros duplicados/inactivos y códigos de evento desconocidos se rechazan. Confirmación general del usuario.
- [x] Creador sin membresía no ve el canal en la lista propia. Miembro ve su canal; otro usuario no. `VIEW_ALL` consulta activos y `VIEW_ARCHIVED` consulta archivados. Confirmación general del usuario.
- [x] Archivo, reactivación y borrado lógico responden a sus permisos y transiciones; canales archivados/eliminados no aparecen en la lista personal. Confirmación general del usuario.
- [x] `users/options` aplica búsqueda, cliente, tipo de usuario y paginación de forma combinada; `in-app-event-types/options` devuelve `[]`. Confirmación general del usuario.
- [x] Sin sesión: 401; sin permiso o membresía: 403; ID inexistente: 404; request inválido: 400. Respuesta en el envelope habitual. Confirmación general del usuario.
