# Reportes XLSX de registros de servicio

- Definition status: completed
- Implementation ready: yes — el usuario autorizó continuar con las equivalencias registradas.
- Implementation status: completed
- Validation status: completed — confirmación general del usuario, sin resultados por escenario
- Spec status: completed

## Resultado

Descargar al momento dos reportes XLSX basados en `2026.xlsx` y `Ejemplo pago facturas- Cuentas por cobrar.xlsx`, desde los módulos administrativo y de facturación, sin almacenar copias. Cada descarga incluye todas las coincidencias de los filtros activos, con el alcance y permiso READ del módulo desde el que se solicita.

## Alcance

- Dos formatos de reporte, disponibles en cada módulo (cuatro combinaciones). Una hoja por archivo, con columnas presentes en el modelo en el orden del Excel de referencia.
- Omitir columnas cuyo dato no existe hoy en la aplicación. No crear nuevos campos, permisos, migraciones ni seeds.
- Los valores de factura y sus fechas provienen de la factura vigente; los archivos y facturas archivados no participan.
- Exportar todas las coincidencias, independientemente de la página de la tabla. Conservar filtros y reglas de visibilidad de cada listado.
- Generar y entregar el XLSX en la petición, sin escritura de archivos en S3 o en la base de datos. El frontend se abordará después en su propia spec.

## Criterios de aceptación

1. Ambos módulos entregan un XLSX válido para ambos formatos, con cabeceras en el orden aprobado y sin columnas ausentes del modelo.
2. El reporte incluye todas las coincidencias filtradas, sin límite de página; una búsqueda sin resultados entrega cabeceras y cero filas.
3. Administración solo incluye registros activos; facturación solo activos con estado SUBMITTED o INVOICED. Cada ruta requiere READ del módulo propietario; sin token 401 y sin permiso 403.
4. Una celda exportada como texto no se interpreta como fórmula al abrir el archivo. Las fechas se exportan como fechas de Excel cuando estén presentes.
5. No se guarda una copia del reporte. Los endpoints existentes conservan su comportamiento.

## Equivalencias elegidas

- «Número» en cuentas por cobrar: folio visible del registro.
- «Columna12»: se omite; el modelo no ofrece una equivalencia confirmada.
- «Observaciones» de cuentas por cobrar: comentarios de facturación solo bajo permiso del módulo de facturación. En la descarga administrativa esa celda permanece vacía, sin exponer comentarios reservados a facturación.
