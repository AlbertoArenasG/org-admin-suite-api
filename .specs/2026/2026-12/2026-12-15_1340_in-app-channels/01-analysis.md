# Análisis

- `Notification` y `NotificationChannel` actuales representan avisos por canales externos. El catálogo `CommunicationChannel` también es externo. El nuevo módulo y sus colecciones serán independientes.
- Los usuarios internos y externos están en `users`; `is_internal_staff` los distingue. `GET /v1/users` es un listado administrativo protegido por `USERS/READ` y no sirve como lookup derivado. `GET /v1/customers/:customerId/users/options` es transversal pero exige asociación a un cliente; se mantiene para sus consumidores actuales.
- La API usa `@RequireAuxiliaryCapability` y catálogo de derivaciones persistidas en roles. El seed `db:seed:roles` reconcilia los roles custom sin modificar `updatedAt` ni `updatedBy`.
- El catálogo de eventos no necesita una colección: código más endpoint de opciones. Se inicia vacío para no inventar productores.
- No hay datos de canales existentes, así que no hay migración de documentos. Mongoose crea colecciones e índices al desplegar los modelos. El seed de roles sí será necesario.
- Riesgos principales: acceso a entradas tras retirada o revocación de permisos; duplicación por concurrencia o reintentos; consistencia de lectura entre canales; filtración accidental de usuarios o mensajes entre clientes. El acceso por membresía se comprueba al leer y la publicación conserva un ID estable por ocurrencia.
