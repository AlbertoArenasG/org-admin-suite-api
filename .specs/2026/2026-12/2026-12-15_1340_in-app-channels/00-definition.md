# Canales y notificaciones dentro de la aplicación

Definition status: completed
Implementation ready: yes — autorizado expresamente por el usuario el 15 de diciembre de 2026 para trabajar el ciclo completo.
Implementation status: completed
Validation status: completed — confirmación general del usuario para el alcance de esta spec
Spec status: completed

## Resultado

Crear el núcleo de canales dentro de la aplicación para usuarios internos y externos: administración, membresía, entradas compartidas, notificaciones personales y lectura coherente en todos los canales. Dejar un servicio de publicación invocable por productores futuros y dos catálogos transversales de opciones.

## Alcance

- Canales activos, archivados, reactivados y eliminados lógicamente; miembros explícitos, con `visibleFrom` UTC al ingreso y revocación al salir.
- Un canal puede empezar sin miembros ni tipos de evento. Su creador no se vuelve miembro automáticamente.
- Un mismo suceso (`occurrenceId`) puede producir entradas en varios canales, pero una sola notificación por usuario; leerla en cualquier canal sincroniza el estado de lectura en todos.
- `VIEW_ALL` da acceso administrativo a canales activos sin generar notificaciones. `VIEW_ARCHIVED` permite ver archivados. Otros accesos requieren membresía. La eliminación lógica oculta el canal.
- Entradas con contenido humano y Markdown opcional, además de campos optativos de actor, autor, origen, tipo de evento y metadata. El catálogo de tipos de evento vive en código y empieza vacío.
- `GET /v1/users/options` transversal con búsqueda y filtros acumulables `customer_id`, `is_internal_staff`, paginado. El lookup existente por cliente sigue funcionando.
- `GET /v1/in-app-event-types/options` transversal, inicialmente con lista vacía.
- Sin silenciamiento: cada miembro recibe notificaciones.

## Fuera de alcance

Integración de productores de negocio, reglas de vencimiento, envío por correo, SSE, sockets, chat, creación manual de entradas, hilos, historial retroactivo configurable, cambios de visibilidad por destinatario y frontend. Estos casos podrán añadirse sin sustituir las entradas existentes.

## Criterios de aceptación

1. La administración crea un canal con cero o más miembros y códigos de evento válidos; puede editarlo, archivarlo, reactivarlo o eliminarlo lógicamente con permisos separados. No hay rol especial hardcodeado.
2. Un miembro autenticado ve solo canales activos propios y entradas desde su `visibleFrom`. Al retirarlo, deja de ver canal y notificaciones anteriores; al reingresar, su visibilidad empieza en el nuevo ingreso.
3. Un actor con `VIEW_ALL` ve canales activos sin hacerse miembro; con `VIEW_ARCHIVED` ve archivados. Ninguno recibe notificaciones solo por esos permisos.
4. Publicar el mismo `occurrenceId` de nuevo no duplica entradas ni notificaciones; una ocurrencia en varios canales crea una sola notificación por usuario. La publicación en canal archivado o eliminado no crea nuevas entradas y no se reproduce al reactivar.
5. Marcar una notificación leída actualiza el conteo de pendientes en todos los canales donde aparece su ocurrencia. El acceso a notificaciones se valida al consultarlas, no solo cuando se crearon.
6. `users/options` responde solo con usuarios activos seleccionables y aplica conjuntamente búsqueda, cliente e indicador de personal interno; pagina resultados. `in-app-event-types/options` entrega `[]` mientras el catálogo está vacío.
7. Entradas inválidas reciben 400; ausencia de recurso 404; falta de autenticación 401; falta de permiso o membresía 403, bajo el envelope actual de la API. El seed de roles sincroniza capacidades derivadas sin alterar auditoría de roles custom.

## Decisiones abiertas

Ninguna crítica para esta versión. La validación manual y el seed de roles corresponden al usuario.
