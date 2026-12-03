# Análisis

Hoy `service_number` y `service_number_display` son únicos globalmente y el display es un número con relleno a cuatro dígitos. El contador `customer_service_records` es global. Creación directa y conversión de recolecciones consumen ese contador; ambas reciben `requested_at` por registro. La fecha de solicitud se puede editar.

El mapper de dominio recalcula el display del entero. Dos proyecciones ligeras de cronograma también lo calculan a partir del entero. La lista administrativa y la del portal permiten ordenar por `service_number`; sus búsquedas, y la búsqueda de facturación, usan `service_number_display`. Por ello el cambio debe tocar las proyecciones y el orden, además de creación y persistencia.

Todos los registros históricos son de 2026 por confirmación del usuario. No se validará su año en el dry run; sí se revisarán integridad de números, índices y contador para evitar colisiones. La migración no filtra por `status`.
