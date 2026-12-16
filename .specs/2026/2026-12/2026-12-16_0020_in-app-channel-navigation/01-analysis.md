# Análisis

- `PATCH /v1/in-app-channels/:id` acepta `name`; entidad y repositorio lo modifican. El schema no impone unicidad de nombre.
- La bandeja filtra por canales activos y membresía/`visible_from`, pero devuelve entradas sin nombre del canal. El presenter tampoco lo incluye.
- La lectura actual usa `page/limit`, orden `createdAt DESC, _id DESC` y `skip`; sirve para compatibilidad, pero no para salto eficiente ni scroll bidireccional.
- `InAppChannelAccessService.readable` ya centraliza miembro, `VIEW_ALL`, `VIEW_ARCHIVED` y soft delete. Se reutiliza.
- No existen canales ni entradas, según confirmación del usuario. No se requiere migración/backfill. El índice existente por canal y fecha se completa con `_id` para la ordenación total.
