# Matriz de validación manual

Responsable: usuario. Validación confirmada por el usuario.

- [x] Crear canal sin `notifications_enabled`: devuelve `false`; editarlo a `true` y volver a `false` conserva miembros y eventos.
- [x] Configurar dos canales para el mismo tipo de aviso de servicio a cliente, uno con avisos apagados y otro encendidos. Ejecutar el job con un evento materializado pendiente hasta hoy: ambas entradas existen; solo el canal activado genera aviso para el miembro. Repetir el job no duplica entradas.
- [x] Dos miembros ven pendientes propios; leer un canal como uno deja intactos los pendientes del otro miembro.
- [x] Una ocurrencia en dos canales sigue pendiente en el otro después de abrir el primero.
- [x] Abrir canal limpia todos sus pendientes actuales; una entrada posterior vuelve a incrementar el conteo. Repetir lectura no cambia el resultado.
- [x] Abrir canal reconoce avisos correspondientes; reconocer solo un aviso en campanita no limpia el canal.
- [x] `VIEW_ALL` sin membresía consulta entradas pero no puede marcar lectura personal. Revocar membresía oculta conteos; reingreso solo muestra entradas desde nuevo `visible_from`.
- [x] Sin JWT 401; no miembro 403 al marcar lectura; canal inexistente o eliminado 404; contrato y envelope habituales.
- [x] El catálogo ofrece los dos tipos de aviso. El job exige token interno, devuelve cursor para lotes de 100 y al agotarlo devuelve `null`; el evento queda `TRIGGERED`, actualiza `next_trigger_date` y no cambia auditoría del registro. No se envía correo.
