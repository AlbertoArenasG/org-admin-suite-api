export interface InAppEventTypeOption {
  code: string;
  nameKey: string;
}

// Los productores añadirán aquí sus códigos cuando se conecten en otras specs.
export const IN_APP_EVENT_TYPES_CATALOG: readonly InAppEventTypeOption[] = [];

export function isInAppEventType(code: string): boolean {
  return IN_APP_EVENT_TYPES_CATALOG.some((item) => item.code === code);
}
