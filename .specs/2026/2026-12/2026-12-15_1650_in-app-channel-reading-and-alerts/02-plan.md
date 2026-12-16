# Plan

1. Documentar contratos y artefactos, revisar coherencia.
2. Incorporar `notifications_enabled` a canal, DTO, persistencia, publicación y presenter.
3. Incorporar lectura personal de canal, conteos y endpoint de reconocimiento; desvincular `read_at` de entradas del estado de notificación.
4. Conectar el primer productor desde un job interno para los avisos materializados de servicios a clientes, con catálogo de dos eventos, lotes e idempotencia.
5. Actualizar handoff, runbook, Postman, validación estática y matriz manual. Esperar confirmación del usuario para cerrar.
