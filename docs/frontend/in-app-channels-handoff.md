# Canales dentro de la aplicación: contrato de backend

Estado: backend implementado, seed de roles aplicado y validación manual de su alcance confirmada por el usuario. El frontend está fuera de esta entrega.

## Opciones transversales

`GET /v1/users/options`: requiere JWT y la capacidad derivada `USERS/READ_OPTIONS`. Acepta `search`, `customer_id`, `is_internal_staff`, `page` y `limit`. Los filtros se combinan. Solo devuelve usuarios activos; respuesta paginada con `id`, `name`, `lastname`, `full_name` y `email`. No requiere `USERS/READ` administrativo.

`GET /v1/in-app-event-types/options`: requiere JWT y `IN_APP_EVENT_TYPES/READ_OPTIONS`. Devuelve `[]` hasta que se conecte el primer productor de eventos. No interpretar la lista vacía como error.

Ambas capacidades se derivan de cualquier permiso directo del módulo `IN_APP_CHANNELS`. El frontend no debe consultar ni editar las capacidades derivadas en roles.

## Canales

El catálogo `IN_APP_CHANNELS` expone `CREATE`, `UPDATE`, `ARCHIVE`, `DELETE`, `VIEW_ALL` y `VIEW_ARCHIVED`. No existe `READ` para miembros: el usuario autenticado lee los canales activos a los que pertenece. `VIEW_ALL` permite consultar todos los activos y `VIEW_ARCHIVED` los archivados; ninguno lo agrega como miembro ni le genera notificaciones. El creador tampoco se agrega automáticamente. Los canales archivados dejan de recibir entradas, pueden reactivarse con `ARCHIVE` y los eliminados quedan ocultos mediante soft delete.

| Ruta | Acceso | Contrato |
| --- | --- | --- |
| `POST /v1/in-app-channels` | `CREATE` | `{name, description?, event_types: [], member_user_ids: []}`; devuelve canal |
| `PATCH /v1/in-app-channels/:channelId` | `UPDATE` | campos editables opcionales; `member_user_ids` sustituye la lista |
| `POST /v1/in-app-channels/:channelId/archive` | `ARCHIVE` | archiva canal activo |
| `POST /v1/in-app-channels/:channelId/reactivate` | `ARCHIVE` | reactiva canal archivado |
| `DELETE /v1/in-app-channels/:channelId` | `DELETE` | soft delete |
| `GET /v1/in-app-channels` | JWT + membresía | canales activos propios; `page`, `limit` |
| `GET /v1/in-app-channels/all` | `VIEW_ALL` | todos los activos; `page`, `limit` |
| `GET /v1/in-app-channels/archived` | `VIEW_ARCHIVED` | todos los archivados; `page`, `limit` |
| `GET /v1/in-app-channels/:channelId/entries` | miembro, `VIEW_ALL` o `VIEW_ARCHIVED` según estado | entradas con `read_at` personal; `page`, `limit` |
| `GET /v1/in-app-channels/unread-counts` | JWT | `[{channel_id, count}]` para membresías activas |

`visible_from` se guarda en UTC al agregar cada miembro. Quitar un miembro revoca su lectura; al reingresar, solo ve entradas desde el nuevo `visible_from`. Los miembros retenidos conservan su fecha. Un canal puede tener cero miembros y cero tipos de evento.

## Bandeja personal

`GET /v1/in-app-notifications?page=1&limit=20` devuelve una notificación por ocurrencia visible, con `entries` de los canales donde el usuario sigue siendo miembro. `PATCH /v1/in-app-notifications/:notificationId/read` marca esa ocurrencia como leída en todos esos canales; el conteo por canal usa ese mismo estado. `read_at` y `created_at` están en UTC. Al perder membresía, la bandeja y los conteos dejan de mostrar esas entradas.

La publicación es un servicio interno para productores futuros, sin endpoint público en esta spec. El catálogo de tipos de evento comienza vacío, por lo que todavía no habrá entradas de negocio ni notificaciones reales. Las respuestas usan el envelope y paginación habituales de la API. Sin JWT: 401; sin permiso o membresía: 403; recurso inexistente: 404; datos inválidos: 400.
