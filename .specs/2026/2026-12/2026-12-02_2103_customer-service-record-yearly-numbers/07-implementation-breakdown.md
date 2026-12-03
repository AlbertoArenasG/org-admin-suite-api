# Slices

1. Dominio, schema, mapper y creación directa: año fijo, formato y contador anual. Estado: código completado.
2. Conversión desde recolección, proyecciones timeline y ordenación administrativa/portal. Estado: código completado.
3. Migración idempotente de históricos 2026, índices y contador; scripts dry run/apply. Estado: completado; ejecución y comprobación posterior confirmadas por el usuario.
4. Handoff, colección Postman, build/lint y revisión integral. Estado: completado; validaciones locales confirmadas por el usuario.

## Comandos ejecutados por el usuario

Desde `org-admin-suite-api`, con `.env` apuntando a la base correcta y sin escrituras concurrentes de nuevos registros:

1. `npm run db:migrate:service-number-year:dry-run` — solo lectura; revisar total, pendientes, máximo 2026, contador e índices. Debe terminar con `Dry run finished without writes.`
2. `npm run db:migrate:service-number-year:apply` — actualiza año y display, contador e índices; debe terminar con `Integrity check: OK` y `Result: SUCCESS`.
3. Repetir `npm run db:migrate:service-number-year:dry-run` — esperado: `Records pending: 0`, contador de 2026 al menos igual al máximo y ambos índices únicos presentes; el índice único global anterior ausente.

El usuario compartió las salidas de los tres comandos; el dry run final informó 0 pendientes y contador 2026 en 111. También confirmó sus validaciones locales sin detallar resultados por escenario.
