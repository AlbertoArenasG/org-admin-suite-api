# Filtros de registros de servicio a clientes

- Definition status: completed
- Implementation ready: yes — el usuario autorizó iniciar la spec de backend el 2 de diciembre de 2026.
- Implementation status: completed
- Validation status: completed — el usuario confirmó la validación manual el 2 de diciembre de 2026.
- Spec status: completed

## Resultado

Ampliar búsqueda y filtros de `GET /v1/customer-service-records` y `GET /v1/billing/customer-service-records`, sin cambiar sus permisos ni sus reglas de visibilidad. La UI se abordará en una spec frontend posterior.

## Alcance

- Búsqueda general: conservar los campos actuales y añadir modelo, serie y referencias vigentes de cotización, orden de compra y factura. Los catálogos siguen filtrándose por sus códigos/IDs.
- Filtros individuales por folio visible, cliente, contacto asociado, estado operativo, tipo de servicio, nombre/identificador/marca/modelo/serie de equipo y las tres referencias documentales vigentes. Los filtros textuales aceptan coincidencia parcial, sin distinguir mayúsculas ni acentos; se combinan con AND entre campos y con la búsqueda general.
- Períodos: conservar solicitud, recepción, entrega estimada al cliente y retorno estimado del proveedor; añadir salida real al proveedor, retorno real del proveedor y entrega real al cliente. En facturación añadir emisión, entrega de factura, pago estimado y pago real de la facturación vigente. Cada rango acepta solo desde, solo hasta o ambos, con fechas ISO `YYYY-MM-DD`.
- Facturación conserva su alcance SUBMITTED/INVOICED y READ propio. El listado expondrá las fechas vigentes de emisión, entrega y pago real, además del pago estimado que ya expone. No incluye archivos ni facturas archivadas.
- Sin migración de documentos, nuevos permisos ni cambios en la entidad: los campos ya existen.

## Criterios de aceptación

1. Filtros individuales y búsqueda general devuelven coincidencias correctas en ambos listados, con total y paginación coherentes.
2. Las cuatro fechas de facturación filtran solo la información vigente y sus valores se exponen en el listado de facturación.
3. Cada rango funciona con un solo extremo o ambos; una fecha con formato inválido produce error 400 del pipeline de validación.
4. Administración mantiene registros ACTIVE; facturación mantiene únicamente ACTIVE con SUBMITTED/INVOICED, incluso al combinar filtros.
5. Sin token se recibe 401 y sin READ del módulo correspondiente 403; las rutas y filtros actuales siguen funcionando.

Decisiones abiertas: ninguna para backend. La validación manual fue confirmada por el usuario.
