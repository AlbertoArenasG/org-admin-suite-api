export interface InAppEventTypeOption {
  code: string;
  nameKey: string;
}

export const IN_APP_EVENT_TYPES_CATALOG: readonly InAppEventTypeOption[] = [
  {
    code: 'CUSTOMER_SERVICE_RECORD_CUSTOMER_DELIVERY_DUE',
    nameKey: 'IN_APP_EVENT_TYPE.CUSTOMER_SERVICE_RECORD_CUSTOMER_DELIVERY_DUE',
  },
  {
    code: 'CUSTOMER_SERVICE_RECORD_PROVIDER_RETURN_DUE',
    nameKey: 'IN_APP_EVENT_TYPE.CUSTOMER_SERVICE_RECORD_PROVIDER_RETURN_DUE',
  },
];

export function isInAppEventType(code: string): boolean {
  return IN_APP_EVENT_TYPES_CATALOG.some((item) => item.code === code);
}
