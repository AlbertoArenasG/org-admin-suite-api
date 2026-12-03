# Folios anuales de registros de servicio a clientes

- Definition status: completed
- Implementation ready: yes — el usuario autorizó iniciar el ciclo completo el 2 de diciembre de 2026.
- Implementation status: completed — código, migración preparada, Postman y handoff; operación de datos pendiente del usuario.
- Validation status: pending — migración y matriz manual a cargo del usuario.
- Spec status: in_progress

## Resultado

Los folios se asignan con el año de `requested_at` al crear el registro: `26-0001`, `26-0002`, `27-0001`. Cada año mantiene su propio consecutivo; la edición posterior de `requested_at` no renumera el registro. El ancho de cuatro dígitos es mínimo: `26-10000` es válido.

## Alcance

- Mantener `service_number` numérico; agregar `service_number_year` como año completo e inmutable; materializar `service_number_display` con dos dígitos de año y secuencia de al menos cuatro dígitos.
- Aplicar la asignación en creación directa y conversión desde recolección, incluida la conversión de varios equipos.
- Actualizar consultas temporales administrativas y del portal, búsqueda y ordenación de folios, sin cambiar rutas, permisos, ni forma de respuesta HTTP.
- Migrar **todos** los registros históricos, incluidos soft deleted, al año 2026; conservar `service_number` y los campos `createdAt`, `updatedAt`, `created_by`, `updated_by`. Inicializar contador de 2026 con el máximo global histórico. Sustituir índice único numérico global por índice único compuesto año/número; conservar unicidad de display.
- Proporcionar dry run y apply independientes. El usuario los ejecuta y valida manualmente. No se crean pruebas automatizadas por la política vigente.

La migración debe ejecutarse con la creación de registros detenida antes de poner en servicio el código nuevo: los documentos históricos aún no tienen año y el índice único global anterior impide reiniciar el consecutivo en 2027. Esto es una precondición técnica de compatibilidad, no una tarea de despliegue para cerrar la spec.

## Criterios

1. Registros con solicitud en 2026 y 2027 obtienen contadores distintos; solicitud retroactiva en 2026 usa el contador de 2026.
2. La asignación atómica mantiene unicidad en creaciones concurrentes y la conversión de varios equipos asigna un número por registro.
3. Cambiar la fecha de solicitud no modifica año, entero ni display del folio.
4. Lista, detalle, cronogramas, portal, facturación y correos muestran el mismo folio; búsqueda por display encuentra el folio completo; ordenación por folio considera año y número.
5. Dry run no escribe; apply preserva auditoría y números históricos, incluye borrados lógicos y deja índices y contador verificables. La repetición de apply no modifica datos ya migrados.

Decisiones abiertas: ninguna. La operación de la migración y la validación manual permanecen pendientes del usuario.
