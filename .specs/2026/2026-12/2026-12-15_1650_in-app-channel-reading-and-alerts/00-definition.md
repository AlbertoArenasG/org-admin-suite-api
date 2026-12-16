# Lectura de canales y primer productor de avisos

Definition status: completed
Implementation ready: yes — autorizado por el usuario al pedir el ciclo completo el 15 de diciembre de 2026
Implementation status: completed
Validation status: completed — confirmada por el usuario
Spec status: completed

## Resultado

Separar el pendiente personal de cada canal de la lectura de la campanita. Abrir un canal reconoce todas sus entradas existentes, con comportamiento de chat. Cada canal decide si sus entradas también crean avisos personales; la opción inicia apagada. Procesar los avisos materializados de servicios a clientes mediante un job interno que publique entradas en canales.

## Alcance

- Pendiente por usuario y canal, sin compartir lectura entre canales aunque las entradas representen la misma ocurrencia.
- Operación explícita de lectura al abrir un canal activo; solo el miembro puede ejecutarla. El frontend invocará la operación al abrirlo; GET de entradas no modifica estado.
- Los avisos personales mantienen su lectura independiente. Abrir un canal reconoce también los avisos vinculados a las ocurrencias que contiene; reconocer solo el aviso no lee el canal.
- Configuración booleana `notifications_enabled` por canal, predeterminada en `false`; solo canales activos con la opción encendida generan avisos para sus miembros. Una ocurrencia produce como máximo un aviso por usuario, aunque aparezca en varios canales.
- Conservación de autorizaciones, membresía, `visible_from`, paginación y rutas existentes.
- Dos tipos de evento en el catálogo: compromiso de entrega al cliente y retorno del proveedor. Job interno por lotes que procesa vencimientos materializados hasta hoy en Ciudad de México, publica entradas y marca ocurrencias procesadas sin duplicarlas en reintentos.

## Fuera de alcance

Otros productores de eventos, correo, push, frontend, preferencias individuales, lectura por viewport, marcar entradas una por una, notificaciones sin canal.

## Criterios de aceptación

1. Crear o editar un canal permite configurar `notifications_enabled`; omitirlo al crear equivale a `false`. El contrato de lectura devuelve el valor.
2. Publicar en canales con avisos apagados crea entradas y pendientes de canal, sin avisos personales. En canales encendidos crea avisos solo para miembros, deduplicados por usuario y ocurrencia.
3. Antes de abrir un canal, su conteo incluye sus entradas visibles. La lectura reduce solo su conteo; el mismo suceso en otro canal conserva su pendiente.
4. Abrir canal activo como miembro marca sus entradas existentes hasta el momento de la operación y reconoce avisos de esas ocurrencias. No lee entradas publicadas después. Repetir la operación es idempotente. `VIEW_ALL` sin membresía no genera lectura.
5. Marcar una notificación como leída modifica solo la campanita, no el pendiente de ningún canal.
6. Al retirar membresía, las entradas y conteos dejan de ser visibles; el reingreso conserva `visible_from` nuevo. Canales archivados/eliminados no aportan pendientes.
7. JWT ausente: 401; no miembro en lectura: 403; canal inexistente/eliminado: 404. Las respuestas usan el envelope actual.
8. El job requiere token interno, pagina hasta agotar candidatos y publica cada ocurrencia pendiente vencida en los canales activos configurados. Distingue entrega al cliente y retorno del proveedor. Repetirlo no duplica entradas. No envía correo ni modifica auditoría del registro.

## Decisiones abiertas

Ninguna crítica.
