# Slices

1. **Opción de avisos:** entidad, DTO, presenter, repositorio y publicación. Comprobar que la configuración omitida vale `false`, que editarla no altera miembros y que los avisos se generan solo cuando está activa. Build y lint enfocado; validación manual posterior del usuario.
2. **Lectura de canal:** colección y puerto de lectura, endpoint `PATCH .../read`, casos de uso, conteos y listado de entradas. Comprobar que solo el miembro marca, que el conteo es personal e independiente por canal y que leer la campanita no lo modifica. Build y lint enfocado; validación manual posterior del usuario.
3. **Primer productor:** catálogo de dos eventos, job interno por lotes para avisos materializados de servicios a clientes, escritura condicional del estado de la ocurrencia y cursor. No hay proceso programado ni correo en esta entrega.
4. **Contrato y entrega:** handoff, runbook, Postman, documentación de reglas, build y lint enfocado, matriz manual. Comparar todos los artefactos previstos con el diff. Validación manual confirmada por el usuario.
