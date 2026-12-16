# Validación manual del usuario

- [x] Crear dos canales con el mismo nombre; intentar renombrar uno con PATCH y confirmar 400 sin alterarlo.
- [x] Editar descripción, miembros y tipos de evento tras retirar el nombre del contrato.
- [x] Con una ocurrencia en dos canales con igual nombre, consultar bandeja: un aviso, dos entradas con IDs distintos y `channel_name` legible.
- [x] Abrir ventana sin cursor; comprobar últimos elementos y orden cronológico.
- [x] Abrir ventana con `anchor_entry_id` antiguo; comprobar objetivo y contexto a ambos lados. Continuar con `older_than` y `newer_than` sin duplicados, hasta agotar ambos extremos.
- [x] Comprobar misma fecha/hora en dos entradas, publicación concurrente y límite 1/100.
- [x] Confirmar 401 sin JWT, 403 sin membresía, 404 para cursor de otro canal, inexistente, invisible o canal eliminado, 400 para parámetros incompatibles.
- [x] Confirmar que `VIEW_ARCHIVED` consulta ventana archivada y que la bandeja ya no ofrece canales archivados; GET no cambia lecturas.

Matriz completada según confirmación del usuario el 16 de diciembre de 2026.
