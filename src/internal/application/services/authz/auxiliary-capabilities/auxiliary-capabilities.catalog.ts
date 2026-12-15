import { AuxiliaryCapabilityCatalogEntry } from './auxiliary-capabilities.types';

export const AUXILIARY_CAPABILITIES_CATALOG: AuxiliaryCapabilityCatalogEntry[] =
  [
    {
      module: 'USERS',
      capability: 'READ_OPTIONS',
      description:
        'Permite seleccionar usuarios activos en módulos consumidores.',
    },
    {
      module: 'IN_APP_EVENT_TYPES',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar los tipos de evento disponibles para canales.',
    },
    {
      module: 'CONTACTS',
      capability: 'SEARCH',
      description:
        'Permite consultar contactos resumidos para selección en módulos consumidores.',
    },
    {
      module: 'CUSTOMERS',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar clientes activos resumidos para selección reutilizable.',
    },
    {
      module: 'CUSTOMERS',
      capability: 'READ_RELATED_USERS_OPTIONS',
      description:
        'Permite consultar usuarios activos relacionados con un cliente para selección.',
    },
    {
      module: 'CUSTOMER_SERVICE_RECORD_SERVICE_TYPES',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar tipos de servicio activos para registros de servicio a clientes.',
    },
    {
      module: 'PROVIDERS',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar proveedores activos resumidos para selección reutilizable.',
    },
    {
      module: 'RECIPIENT_GROUPS',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar grupos destinatarios activos para selección reutilizable.',
    },
    {
      module: 'ROLES',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar roles asignables para flujos reutilizables de usuarios.',
    },
    {
      module: 'COMMUNICATION_CHANNELS',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar canales de comunicación disponibles para selección.',
    },
    {
      module: 'EXPIRATION_STATUS_POLICIES',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar políticas de estatus resumidas para selección en módulos consumidores.',
    },
    {
      module: 'EXPIRATION_NOTIFICATION_POLICIES',
      capability: 'READ_OPTIONS',
      description:
        'Permite consultar políticas de notificación resumidas para selección en módulos consumidores.',
    },
  ];
