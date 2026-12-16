# Navegación a entradas de canales

Definition status: completed
Implementation ready: yes — el usuario autorizó el ciclo completo el 16 de diciembre de 2026
Implementation status: completed
Validation status: completed — confirmada por el usuario el 16 de diciembre de 2026
Spec status: completed

## Resultado

Permitir enlaces humanos desde avisos a una entrada concreta, incluso antigua, y entregar tramos de historial que el futuro frontend pueda cargar continuamente en ambas direcciones.

## Alcance

- Nombre de canal inmutable tras crear; se permiten nombres repetidos, también entre activos y archivados. La identidad y las rutas usan IDs.
- Cada entrada visible del aviso incluye `channel_name` vigente, además de `channel_id` e `id` de entrada. Se conserva un aviso por ocurrencia.
- Nueva lectura de ventana de entradas por canal: último tramo o tramo alrededor de una entrada; continuación hacia anteriores o posteriores mediante ID de entrada como cursor. Orden estable y límites acotados.
- Autorización idéntica a la lectura paginada actual; entrada ausente, de otro canal o anterior a `visible_from` no se revela.
- Handoff y Postman actualizados.

## Fuera de alcance

Frontend, mensajes manuales, eventos nuevos, notificaciones de canales archivados, migraciones de datos, seed, cambio de lectura o de la paginación vigente.

## Criterios

1. Crear dos canales con igual nombre funciona; PATCH con `name` se rechaza por contrato. Otros campos siguen editables.
2. El aviso visible contiene nombre e IDs por cada canal visible; la UI puede construir enlaces aun con nombres repetidos. Canales archivados no aparecen en la bandeja actual.
3. Sin cursor, ventana devuelve últimos N. Con `anchor_entry_id`, incluye el objetivo y contexto previo/posterior. `older_than` y `newer_than` continúan sin saltos ni repeticiones, incluso con timestamps iguales.
4. `has_older`, `has_newer` y cursores identifican límites sin calcular número de página. No hay escritura ni marcado de lectura en GET.
5. Sin JWT 401; canal sin acceso 403; canal/entrada inexistente o invisible 404; parámetros incompatibles o inválidos 400. Archivado exige `VIEW_ARCHIVED`; eliminado 404.

## Decisiones abiertas

Ninguna. La validación manual fue confirmada por el usuario.
