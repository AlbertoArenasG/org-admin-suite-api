# Decisiones

- El año del folio es el de `requested_at` al momento de crear; no es el año de `createdAt`. Es inmutable para mantener la identidad aunque cambie la fecha de solicitud.
- `service_number` conserva el entero, con contador independiente por año. La unicidad pasa de entero global a pareja año/entero; el display completo sigue siendo único.
- El display usa los dos últimos dígitos del año y un mínimo de cuatro para el número; no trunca a partir de 10000.
- Los históricos son todos de 2026 por confirmación del usuario; se migran activos y soft deleted sin renumerar ni modificar auditoría. El máximo histórico inicia el contador 2026.
- El cambio se limita al backend; frontend consume `service_number_display` existente. No hay permisos, rutas ni seeds nuevos.
