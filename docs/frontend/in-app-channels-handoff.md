# Canales dentro de la aplicación: contrato de backend

Estado: backend base y ampliación de navegación implementados y validados por el usuario. El frontend está fuera de esta entrega.

## Opciones transversales

`GET /v1/users/options`: requiere JWT y la capacidad derivada `USERS/READ_OPTIONS`. Acepta `search`, `customer_id`, `is_internal_staff`, `page` y `limit`. Los filtros se combinan. Solo devuelve usuarios activos; respuesta paginada con `id`, `name`, `lastname`, `full_name` y `email`. No requiere `USERS/READ` administrativo.

`GET /v1/in-app-event-types/options`: requiere JWT y `IN_APP_EVENT_TYPES/READ_OPTIONS`. Incluye `CUSTOMER_SERVICE_RECORD_CUSTOMER_DELIVERY_DUE` y `CUSTOMER_SERVICE_RECORD_PROVIDER_RETURN_DUE`. Los canales pueden seleccionar ambos o solo uno.

Ambas capacidades se derivan de cualquier permiso directo del módulo `IN_APP_CHANNELS`. El frontend no debe consultar ni editar las capacidades derivadas en roles.

## Canales

El catálogo `IN_APP_CHANNELS` expone `CREATE`, `UPDATE`, `ARCHIVE`, `DELETE`, `VIEW_ALL` y `VIEW_ARCHIVED`. No existe `READ` para miembros: el usuario autenticado lee los canales activos a los que pertenece. `VIEW_ALL` permite consultar todos los activos y `VIEW_ARCHIVED` los archivados; ninguno lo agrega como miembro ni le genera notificaciones. El creador tampoco se agrega automáticamente. Los canales archivados dejan de recibir entradas, pueden reactivarse con `ARCHIVE` y los eliminados quedan ocultos mediante soft delete.

| Ruta | Acceso | Contrato |
| --- | --- | --- |
| `POST /v1/in-app-channels` | `CREATE` | `{name, description?, event_types: [], member_user_ids: [], notifications_enabled?: false}`; devuelve canal |
| `PATCH /v1/in-app-channels/:channelId` | `UPDATE` | `description`, `event_types`, `member_user_ids` y `notifications_enabled` opcionales; `name` es inmutable y se rechaza |
| `POST /v1/in-app-channels/:channelId/archive` | `ARCHIVE` | archiva canal activo |
| `POST /v1/in-app-channels/:channelId/reactivate` | `ARCHIVE` | reactiva canal archivado |
| `DELETE /v1/in-app-channels/:channelId` | `DELETE` | soft delete |
| `GET /v1/in-app-channels` | JWT + membresía | canales activos propios; `page`, `limit` |
| `GET /v1/in-app-channels/all` | `VIEW_ALL` | todos los activos; `page`, `limit` |
| `GET /v1/in-app-channels/archived` | `VIEW_ARCHIVED` | todos los archivados; `page`, `limit` |
| `GET /v1/in-app-channels/:channelId/entries` | miembro, `VIEW_ALL` o `VIEW_ARCHIVED` según estado | entradas con `read_at` personal; `page`, `limit` |
| `GET /v1/in-app-channels/:channelId/entries/window` | mismo acceso de lectura | ventana cronológica para scroll continuo; `limit`, `anchor_entry_id`, `older_than` o `newer_than` |
| `GET /v1/in-app-channels/unread-counts` | JWT | `[{channel_id, count}]` para membresías activas |
| `PATCH /v1/in-app-channels/:channelId/read` | JWT + miembro de canal activo | reconoce todas las entradas actuales del canal; devuelve `{channel_id, read_at}` |

`visible_from` se guarda en UTC al agregar cada miembro. Quitar un miembro revoca su lectura; al reingresar, solo ve entradas desde el nuevo `visible_from`. Los miembros retenidos conservan su fecha. Un canal puede tener cero miembros y cero tipos de evento.

El nombre se fija al crear el canal. Se permiten canales distintos con el mismo nombre; la identidad, las rutas y los enlaces usan siempre IDs, nunca el nombre. `PATCH` con `name` no modifica el canal y responde 400.

La ventana acepta `limit` de 1 a 100 (predeterminado 20) y como máximo un cursor. Sin cursor entrega las últimas entradas. `anchor_entry_id` entrega hasta `limit` anteriores, la entrada elegida y hasta `limit` posteriores. `older_than`/`newer_than` entregan hasta `limit` anteriores/posteriores, sin repetir el cursor. La respuesta `data` tiene `{entries, target_entry_id, older_cursor, newer_cursor, has_older, has_newer}`. `entries` va en orden cronológico y conserva el formato de entrada, incluido `read_at`. El frontend abre el canal con `anchor_entry_id`, resalta `target_entry_id` y precarga ambos bordes usando los cursores; no calcula páginas. Un cursor ajeno, invisible o inexistente devuelve 404. El GET no marca lecturas.

`notifications_enabled` se devuelve siempre. Su valor predeterminado es `false`: la publicación de entradas no genera avisos en la campanita salvo que la opción esté activada en ese canal. Si una ocurrencia llega a varios canales activados, se conserva un único aviso por usuario.

El frontend debe llamar `PATCH .../read` al abrir un canal. `GET .../entries` no marca lectura. El conteo y el `read_at` de las entradas dependen de la lectura personal del canal, independientemente de la campanita. Leer un canal deja intacto el pendiente de otros canales aunque compartan una ocurrencia. El permiso `VIEW_ALL` sin membresía permite consultar, pero no marcar la lectura personal.

## Bandeja personal

Cada entrada visible de un aviso añade `channel_name`; la interfaz muestra ese nombre, pero arma el enlace con `channel_id` e `id` de entrada, aunque varios canales tengan el mismo nombre.

`GET /v1/in-app-notifications?page=1&limit=20` devuelve una notificación por ocurrencia visible, con `entries` de los canales donde el usuario sigue siendo miembro. `PATCH /v1/in-app-notifications/:notificationId/read` marca únicamente el aviso de la campanita; no modifica los pendientes de canales. Al abrir un canal mediante `PATCH .../read`, los avisos correspondientes a sus ocurrencias visibles quedan leídos. `read_at` y `created_at` están en UTC. Al perder membresía, la bandeja y los conteos dejan de mostrar esas entradas.

El primer productor es el job `POST /v1/internal-jobs/customer-service-records/notifications/process`, protegido por `INTERNAL_JOBS_TOKEN`. Lee eventos materializados pendientes con fecha hasta hoy en Ciudad de México; incluye los compromisos de entrega al cliente y retorno del proveedor. Publica en canales activos que incluyan el tipo de evento correspondiente y marca el evento como procesado. Si ningún canal recibe la ocurrencia, esta permanece pendiente. Devuelve `processed_records`, `triggered_events`, `published_entries`, `next_cursor` y `duration_ms`; se repite con `{"cursor":"<next_cursor>"}` hasta que sea `null`. No envía correo. Las respuestas usan el envelope habitual de la API. Sin JWT: 401; sin permiso o membresía: 403; recurso inexistente: 404; datos inválidos: 400.

Las entradas nuevas de este productor conservan `content` como texto simple y añaden `formatted_content` en Markdown con folio y fecha del aviso. Si existe un estado materializado para el compromiso correspondiente al publicar, `metadata.follow_up_status` guarda una instantánea `{code, label, color_hex}`. El frontend puede mostrar esa etiqueta y su color sin consultar el estado actual del registro. Las entradas ya publicadas no se modifican.
