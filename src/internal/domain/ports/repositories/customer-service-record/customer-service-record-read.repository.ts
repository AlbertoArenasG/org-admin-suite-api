import {
  CustomerServiceRecord,
  CustomerServiceRecordBillingStatus,
  CustomerServiceRecordStatusMaterializationProps,
  CustomerServiceRecordOperationalStatus,
} from '@domain/entities';

export type CustomerServiceRecordTimelineMatch =
  | 'periods'
  | 'customer_milestones';

export type CustomerServiceRecordTimelineMaterialization = Pick<
  CustomerServiceRecordStatusMaterializationProps,
  'source' | 'code' | 'label' | 'labelKey' | 'colorHex' | 'effectiveStartDate'
>;

export interface FindCustomerServiceRecordTimelineParams {
  from: string;
  to: string;
  match: CustomerServiceRecordTimelineMatch;
  page: number;
  perPage: number;
}

export interface CustomerServiceRecordTimelineReadModel {
  id: string;
  serviceNumber: number;
  serviceNumberDisplay: string;
  serviceTypeCode: string;
  serviceTypeName: string;
  requestedAt: string;
  customer: { customerId: string; name: string };
  assets: Array<{ assetId: string; name: string; identifier: string }>;
  operationalStatus: CustomerServiceRecordOperationalStatus;
  customerDelivery: {
    receivedAt: string | null;
    estimatedDeliveryAt: string | null;
    statusMaterialization: CustomerServiceRecordTimelineMaterialization | null;
  };
  provider: {
    providerId: string;
    name: string;
    deliveredToProviderAt: string | null;
    estimatedReturnAt: string | null;
    returnedFromProviderAt: string | null;
    statusMaterialization: CustomerServiceRecordTimelineMaterialization | null;
  } | null;
}

export type CustomerServiceRecordSortField =
  | 'service_number'
  | 'requested_at'
  | 'received_at'
  | 'estimated_customer_delivery_at'
  | 'provider_estimated_return_at'
  | 'operational_status'
  | 'created_at';

export const CUSTOMER_SERVICE_RECORD_SORT_STRATEGIES = [
  'work_priority',
] as const;

export type CustomerServiceRecordSortStrategy =
  (typeof CUSTOMER_SERVICE_RECORD_SORT_STRATEGIES)[number];

export interface FindCustomerServiceRecordsParams {
  page: number;
  perPage: number;
  search?: string | null;
  serviceNumberDisplay?: string | null;
  assetName?: string | null;
  assetIdentifier?: string | null;
  assetBrand?: string | null;
  assetModel?: string | null;
  assetSerialNumber?: string | null;
  quotationReferenceNumber?: string | null;
  purchaseOrderReferenceNumber?: string | null;
  invoiceReferenceNumber?: string | null;
  billingStatus?: CustomerServiceRecordBillingStatus | null;
  operationalStatus?: CustomerServiceRecordOperationalStatus | null;
  serviceTypeCode?: string | null;
  customerId?: string | null;
  customerUserId?: string | null;
  providerId?: string | null;
  hasProvider?: boolean | null;
  requestedAtFrom?: string | null;
  requestedAtTo?: string | null;
  receivedAtFrom?: string | null;
  receivedAtTo?: string | null;
  estimatedCustomerDeliveryAtFrom?: string | null;
  estimatedCustomerDeliveryAtTo?: string | null;
  providerEstimatedReturnAtFrom?: string | null;
  providerEstimatedReturnAtTo?: string | null;
  deliveredToProviderAtFrom?: string | null;
  deliveredToProviderAtTo?: string | null;
  returnedFromProviderAtFrom?: string | null;
  returnedFromProviderAtTo?: string | null;
  deliveredToCustomerAtFrom?: string | null;
  deliveredToCustomerAtTo?: string | null;
  sortStrategy: CustomerServiceRecordSortStrategy | null;
  sorts: Array<{
    field: CustomerServiceRecordSortField;
    direction: 'asc' | 'desc';
  }>;
}

export interface CustomerServiceRecordOperationalCursor {
  createdAt: Date;
  recordId: string;
}

export interface FindOperationalCustomerServiceRecordsParams {
  after?: CustomerServiceRecordOperationalCursor;
  limit: number;
  statusPolicyId?: string | null;
  notificationPolicyId?: string | null;
  commitment?: 'CUSTOMER_DELIVERY' | 'PROVIDER_RETURN' | null;
  notificationDueThrough?: string;
}

export interface ICustomerServiceRecordReadRepository {
  streamForExport(
    params: FindCustomerServiceRecordsParams,
  ): AsyncIterable<CustomerServiceRecord>;
  findTimeline(
    params: FindCustomerServiceRecordTimelineParams,
  ): Promise<{ data: CustomerServiceRecordTimelineReadModel[]; total: number }>;
  findById(recordId: string): Promise<{ data: CustomerServiceRecord | null }>;
  findAll(
    params: FindCustomerServiceRecordsParams,
  ): Promise<{ data: CustomerServiceRecord[]; total: number }>;
  findOperational(
    params: FindOperationalCustomerServiceRecordsParams,
  ): Promise<{ data: CustomerServiceRecord[] }>;
}

export const ICustomerServiceRecordReadRepositoryToken = Symbol(
  'ICustomerServiceRecordReadRepository',
);
