# Decisiones

- Nombre inmutable por canal, sin unicidad. Identidad y enlaces exclusivamente por IDs. El usuario acepta etiquetas iguales para varios canales.
- El backend devuelve `channel_name` con cada entrada visible de la bandeja; la UI nunca construye un nombre a partir del ID.
- Ventana nueva con `anchor_entry_id`, `older_than` o `newer_than` (excluyentes). Cada cursor es un ID público de entrada. Evita depender del número de página ante entradas nuevas.
- El GET de ventana no marca lecturas; el PATCH actual conserva esa responsabilidad. Se conserva el endpoint paginado anterior.
- Canales archivados siguen fuera de la bandeja. Un enlace antiguo debe superar la autorización actual del canal; uno eliminado no abre.
