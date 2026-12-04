import {
  CustomerServiceRecord,
  CustomerServiceRecordBillingStatus,
  CustomerServiceRecordOperationalStatus,
} from '@domain/entities';

export interface FindBillingCustomerServiceRecordsParams {
  page: number;
  perPage: number;
  search: string | null;
  serviceNumberDisplay: string | null;
  assetName: string | null;
  assetIdentifier: string | null;
  assetBrand: string | null;
  assetModel: string | null;
  assetSerialNumber: string | null;
  quotationReferenceNumber: string | null;
  purchaseOrderReferenceNumber: string | null;
  invoiceReferenceNumber: string | null;
  operationalStatus: CustomerServiceRecordOperationalStatus | null;
  serviceTypeCode: string | null;
  customerId: string | null;
  customerUserId: string | null;
  requestedAtFrom: string | null;
  requestedAtTo: string | null;
  receivedAtFrom: string | null;
  receivedAtTo: string | null;
  estimatedCustomerDeliveryAtFrom: string | null;
  estimatedCustomerDeliveryAtTo: string | null;
  providerEstimatedReturnAtFrom: string | null;
  providerEstimatedReturnAtTo: string | null;
  deliveredToProviderAtFrom: string | null;
  deliveredToProviderAtTo: string | null;
  returnedFromProviderAtFrom: string | null;
  returnedFromProviderAtTo: string | null;
  deliveredToCustomerAtFrom: string | null;
  deliveredToCustomerAtTo: string | null;
  billingIssuedAtFrom: string | null;
  billingIssuedAtTo: string | null;
  billingDeliveredAtFrom: string | null;
  billingDeliveredAtTo: string | null;
  billingEstimatedPaymentAtFrom: string | null;
  billingEstimatedPaymentAtTo: string | null;
  billingPaidAtFrom: string | null;
  billingPaidAtTo: string | null;
  billingStatus:
    | CustomerServiceRecordBillingStatus.SUBMITTED
    | CustomerServiceRecordBillingStatus.INVOICED
    | null;
}

export interface IBillingCustomerServiceRecordReadRepository {
  streamForExport(
    params: FindBillingCustomerServiceRecordsParams,
  ): AsyncIterable<CustomerServiceRecord>;
  findOverdueCandidates(params: {
    today: string;
    after?: { createdAt: Date; recordId: string };
    limit: number;
  }): Promise<{ data: CustomerServiceRecord[] }>;
  findAll(
    params: FindBillingCustomerServiceRecordsParams,
  ): Promise<{ data: CustomerServiceRecord[]; total: number }>;
  findById(recordId: string): Promise<{ data: CustomerServiceRecord | null }>;
}

export const IBillingCustomerServiceRecordReadRepositoryToken = Symbol(
  'IBillingCustomerServiceRecordReadRepository',
);
