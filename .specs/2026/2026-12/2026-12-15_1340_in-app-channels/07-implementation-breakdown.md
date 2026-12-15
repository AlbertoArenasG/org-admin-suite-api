# Slices

## Slice 1 — opciones transversales

Tarea 2. Añadir `GET /v1/users/options` con `search`, `customer_id`, `is_internal_staff`, `page`, `limit` combinables; reutilizar puerto de usuarios y proyección resumida. Añadir `GET /v1/in-app-event-types/options` de catálogo en código vacío. Registrar capacidades derivadas, seed de roles como paso del usuario, Postman y handoff. Cierre: build y contrato/documentación revisados; no afirmar resultado HTTP sin validación del usuario.

## Slice 2 — canales y membresía

Tarea 3. Añadir esquema, puertos, repositorios, casos de uso, CQRS, controladores y presenters de creación, edición, archivo, reactivación, borrado y lectura. Guard de un permiso para mutaciones y consultas administrativas; autorización por membresía para consulta ordinaria. `visibleFrom` al agregar miembro. Cierre: compila, reglas documentadas y matriz manual aplicable confirmada por el usuario.

## Slice 3 — publicación y notificaciones

Tarea 4. Servicio de publicación exportado, con ID de ocurrencia y selección de canales por tipos de evento. Una entrada por canal/ocurrencia y una notificación por usuario/ocurrencia. No conecta módulos de negocio. Cierre: revisión de índices, idempotencia y compilación.

## Slice 4 — lectura

Tarea 5. Bandeja personal, entradas por canal, conteos por canal y marcado como leído desde la notificación personal. Revocar acceso al retirar membresía; no duplicar por múltiples canales. Cierre: rutas, Postman, handoff, build; validación manual futura.

## Slice 5 — documentación y entrega

Tarea 6. Revisar código y documentos, ejecutar build/lint enfocado, actualizar documentación viva e índice. El usuario ejecuta `npm run db:seed:roles:dry-run` y, si es correcto, `npm run db:seed:roles`, para reconciliar permisos y capacidades sin tocar auditoría de roles custom. Después hace validación manual de roles, membresía, archivado, lectura, duplicación y filtros. Solo entonces se puede cerrar la spec.
