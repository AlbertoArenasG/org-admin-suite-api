# Decisiones

- Se amplían los listados existentes, cada uno en su módulo y pipeline. No hay un permiso nuevo; se conservan READ y visibilidad respectivos.
- Los campos capturados manualmente se buscan también con `search`; filtros textuales individuales permiten coincidencia parcial. Los catálogos se filtran por ID o código.
- Los rangos nuevos siguen el contrato `*_from` / `*_to` de los rangos actuales y admiten extremos abiertos.
- «Factura» y sus fechas significan exclusivamente factura y facturación vigentes; no se consulta el archivo histórico.
- La UI, incluyendo qué filtros se muestran en cada vista y su selector de período, corresponde a la spec frontend posterior. Reportes quedan fuera.
