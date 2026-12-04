# Matriz de validación manual

Responsable: usuario. Estado: validación manual confirmada de forma general el 2026-12-03. El usuario no compartió resultados individuales; los puntos siguientes conservan la matriz prevista sin atribuir una confirmación específica a cada escenario.

## Descarga y contenido

- Con READ administrativo, descargar los dos formatos; abrir ambos XLSX y confirmar que las columnas conservan el orden aprobado y que los valores corresponden a registros visibles de administración.
- Con READ de facturación, descargar los dos formatos; confirmar que solo contienen registros enviados o facturados, nunca `NOT_SUBMITTED` ni eliminados.
- Aplicar filtros combinados de texto, catálogo y rango de fecha en cada módulo; comparar el conjunto filtrado con el listado y comprobar que exporta registros de páginas posteriores.
- Repetir con filtros sin coincidencias: el libro debe abrir y contener solo cabeceras.
- Confirmar que fechas disponibles se abren como fechas y que campos vacíos quedan vacíos, sin inferir importes, IVA ni fechas fiscales.
- Comprobar un registro con varios equipos, contactos o complementos: una sola fila y todos los valores vigentes representados.
- Confirmar que no aparecen datos de facturas archivadas ni columnas sin fuente actual.

## Acceso y resistencia

- Sin sesión, confirmar 401; con sesión pero sin READ del módulo correspondiente, confirmar 403 para los dos formatos.
- Probar `reportKind` inválido y filtro mal formado: 400, sin descargar libro.
- Probar nombre o referencia que comience con `=`, `+`, `-` o `@`: Excel debe mostrar texto literal, sin ejecutar fórmula.
- Descargar un conjunto considerable de registros y verificar que el archivo abre completo y la petición no degrada la API.
- Confirmar que no se crea una copia en S3 ni en la base de datos.
