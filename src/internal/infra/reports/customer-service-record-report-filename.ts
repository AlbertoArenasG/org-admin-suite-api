import type { CustomerServiceRecordReportKind } from './customer-service-record-report-columns';

export function customerServiceRecordReportFilename(
  kind: CustomerServiceRecordReportKind,
  scope: 'administration' | 'billing',
  date = new Date(),
): string {
  const report = kind === 'services' ? 'servicios' : 'cuentas-por-cobrar';
  const billing = scope === 'billing' ? '-facturacion' : '';
  return `${report}${billing}-${date.toISOString().slice(0, 10)}.xlsx`;
}
