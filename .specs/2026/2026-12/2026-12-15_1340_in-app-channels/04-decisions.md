# Decisiones

- `InAppChannel`, `InAppChannelEntry` e `InAppNotification` son recursos separados de notificaciones y canales externos existentes.
- Membresía explícita por `userId`, sin adhesión automática del creador; miembros pueden ser internos o externos. `visibleFrom` inicia al entrar. Un cambio futuro podrá retrocederla de forma explícita.
- Sin permiso `READ` para miembros: autenticación + membresía. Los permisos de administración son `CREATE`, `UPDATE`, `ARCHIVE`, `DELETE`, `VIEW_ALL`, `VIEW_ARCHIVED`. La operación `ARCHIVE` cubre reactivación. Un permiso en guard por endpoint.
- Archivado reversible; borrado lógico sin restauración pública. Los dos estados detienen publicación. No hay silenciamiento.
- `occurrenceId` identifica un suceso, distinto del ID de origen y de los IDs de entrada/notificación. La lectura es personal por usuario y ocurrencia, no por canal.
- `content` requerido, `formattedContent` Markdown optativo que se presenta junto con `content`. `actorUserId` y `authorUserId` distinguen autor humano futuro de quien ocasionó un evento. Catálogo `eventType` en código, inicialmente vacío; ningún productor conectado en esta spec.
- Lookup general de usuarios y opciones de eventos como capacidades transversales derivadas. Búsqueda y filtros del primero son acumulables. Mantener lookup por cliente para compatibilidad.
