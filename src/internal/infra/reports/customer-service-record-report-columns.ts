import { CustomerServiceRecordReportItemDto } from '@application/dto';
import {
  CustomerServiceRecordInvoiceStatus,
  CustomerServiceRecordOperationalStatus,
} from '@domain/entities';

export type CustomerServiceRecordReportKind = 'services' | 'receivables';
export type ReportCell = string | Date | null;
export interface ReportColumn {
  header: string;
  width: number;
  value: (item: CustomerServiceRecordReportItemDto) => ReportCell;
}

const date = (value: string | null | undefined): Date | null => {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};
const joined = (values: Array<string | null | undefined>): string =>
  values.filter((value): value is string => Boolean(value?.trim())).join('\n');
const operationalLabels: Record<
  CustomerServiceRecordOperationalStatus,
  string
> = {
  PENDING: 'Pendiente',
  IN_PROGRESS: 'En proceso',
  COMPLETED: 'Completado',
  CANCELLED: 'Cancelado',
};
const invoiceLabels: Record<CustomerServiceRecordInvoiceStatus, string> = {
  PENDING: 'Pendiente',
  IN_PROCESS_PAYMENT: 'En proceso de pago',
  PAID: 'Pagada',
  OVERDUE: 'Vencida',
  CANCELLED: 'Cancelada',
  REJECTED: 'Rechazada',
};
const assetField = (
  item: CustomerServiceRecordReportItemDto,
  key: 'name' | 'identifier' | 'brand' | 'model' | 'serialNumber',
) => joined(item.record.assets.map((asset) => asset[key]));

const services: ReportColumn[] = [
  {
    header: 'Registro',
    width: 14,
    value: ({ record }) => record.serviceNumberDisplay,
  },
  {
    header: 'Cliente',
    width: 36,
    value: ({ record }) => record.customer.customerName,
  },
  {
    header: 'Contacto',
    width: 30,
    value: ({ record }) =>
      joined(record.customer.users.map((user) => user.name)),
  },
  {
    header: 'Estatus de servicio',
    width: 20,
    value: ({ record }) => operationalLabels[record.operationalStatus],
  },
  {
    header: 'Tipo de servicio',
    width: 30,
    value: ({ record }) => record.serviceTypeName,
  },
  {
    header: 'Fecha de salida',
    width: 20,
    value: ({ record }) => date(record.provider?.deliveredToProviderAt),
  },
  {
    header: 'Fecha estimada de entrega',
    width: 26,
    value: ({ record }) => date(record.customerDelivery.estimatedDeliveryAt),
  },
  {
    header: 'Fecha de entrega real',
    width: 23,
    value: ({ record }) => date(record.customerDelivery.deliveredToCustomerAt),
  },
  { header: 'Equipo', width: 34, value: (item) => assetField(item, 'name') },
  {
    header: 'ID Equipo',
    width: 22,
    value: (item) => assetField(item, 'identifier'),
  },
  { header: 'Marca', width: 22, value: (item) => assetField(item, 'brand') },
  { header: 'Modelo', width: 22, value: (item) => assetField(item, 'model') },
  {
    header: 'Serie',
    width: 24,
    value: (item) => assetField(item, 'serialNumber'),
  },
  {
    header: 'Cotización',
    width: 22,
    value: ({ record }) => record.quotation.referenceNumber,
  },
  {
    header: 'Orden de compra',
    width: 22,
    value: ({ record }) => record.purchaseOrder.referenceNumber,
  },
  {
    header: 'Factura',
    width: 22,
    value: ({ record }) => record.invoice.referenceNumber,
  },
  {
    header: 'Estatus de factura',
    width: 22,
    value: ({ record }) =>
      record.billing.invoiceStatus
        ? invoiceLabels[record.billing.invoiceStatus]
        : null,
  },
  {
    header: 'Fecha de pago factura',
    width: 25,
    value: ({ record }) => date(record.billing.paidAt),
  },
  {
    header: 'Proveedor',
    width: 30,
    value: ({ record }) => record.provider?.providerName ?? null,
  },
  {
    header: 'Observaciones',
    width: 46,
    value: ({ record }) => record.observations,
  },
];

const receivables: ReportColumn[] = [
  {
    header: 'Número',
    width: 14,
    value: ({ record }) => record.serviceNumberDisplay,
  },
  {
    header: 'Fecha',
    width: 16,
    value: ({ record }) => date(record.billing.issuedAt),
  },
  {
    header: 'Fecha entrega',
    width: 18,
    value: ({ record }) => date(record.billing.deliveredAt),
  },
  {
    header: 'Cliente',
    width: 36,
    value: ({ record }) => record.customer.customerName,
  },
  {
    header: 'Contacto',
    width: 30,
    value: ({ record }) =>
      joined(record.customer.users.map((user) => user.name)),
  },
  {
    header: 'Tipo de servicio',
    width: 30,
    value: ({ record }) => record.serviceTypeName,
  },
  { header: 'Equipo', width: 34, value: (item) => assetField(item, 'name') },
  {
    header: 'Clave',
    width: 22,
    value: (item) => assetField(item, 'identifier'),
  },
  {
    header: 'Orden de compra',
    width: 22,
    value: ({ record }) => record.purchaseOrder.referenceNumber,
  },
  {
    header: 'Estatus',
    width: 22,
    value: ({ record }) =>
      record.billing.invoiceStatus
        ? invoiceLabels[record.billing.invoiceStatus]
        : null,
  },
  {
    header: 'Fecha estimada de pago',
    width: 25,
    value: ({ record }) => date(record.billing.estimatedPaymentAt),
  },
  {
    header: 'Fecha de pago',
    width: 20,
    value: ({ record }) => date(record.billing.paidAt),
  },
  {
    header: 'Complemento de pago',
    width: 28,
    value: ({ record }) =>
      joined(
        record.invoice.paymentComplements.map(
          (complement) => complement.referenceNumber,
        ),
      ),
  },
  {
    header: 'Observaciones',
    width: 48,
    value: ({ billingComments }) => joined(billingComments),
  },
];

export const getCustomerServiceRecordReportColumns = (
  kind: CustomerServiceRecordReportKind,
): ReportColumn[] => (kind === 'services' ? services : receivables);
