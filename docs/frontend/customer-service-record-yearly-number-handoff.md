# Folio anual de registros de servicio

El API asigna el folio con el año de `requested_at` al crear cada registro, tanto en creación directa como en conversión desde recolección. Cada elemento de la conversión puede tener su propia fecha de solicitud. Los folios de 2026 siguen el consecutivo histórico y desde 2027 cada año comienza con 1.

`service_number` sigue siendo numérico; `service_number_display` sigue siendo una cadena materializada en MongoDB y es el valor que debe mostrarse, buscarse y copiarse. Ejemplos: `26-0001`, `26-9999`, `26-10000`, `27-0001`. Cuatro dígitos son el mínimo. El año persistido `service_number_year` es interno y no se agrega al contrato HTTP. La API lee el display persistido; queda fijo aunque luego se modifique `requested_at`.

No cambian rutas, autenticación, permisos ni forma del envelope. Listados, detalle y cronogramas administrativos y del portal, facturación y resultado de conversión devuelven el display con prefijo anual. Ordenar por `service_number` considera primero el año y luego el entero. La búsqueda textual por folio debe enviar el display completo o parcial.
