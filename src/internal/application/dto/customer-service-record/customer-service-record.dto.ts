import {
  PaginatedResultDto,
  PaginationParamsDto,
} from '@application/dto/shared';
import {
  CustomerServiceRecordBillingNotificationProps,
  CustomerServiceRecordBillingStatus,
  CustomerServiceRecordOperationalStatus,
} from '@domain/entities';
import type { CustomerServiceRecordSortStrategy } from '@domain/ports/repositories';
import type { CustomerServiceRecordTimelineMatch } from '@domain/ports/repositories';
import type { CustomerServiceRecordTimelineMaterialization } from '@domain/ports/repositories';

export interface GetCustomerServiceRecordTimelineDto
  extends PaginationParamsDto {
  from: string;
  to: string;
  match: CustomerServiceRecordTimelineMatch;
}

export interface CustomerServiceRecordTimelineViewDto {
  id: string;
  serviceNumber: number;
  serviceNumberDisplay: string;
  serviceType: { code: string; name: string };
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

export type GetCustomerServiceRecordTimelineResultDto =
  PaginatedResultDto<CustomerServiceRecordTimelineViewDto>;

export interface CustomerServiceRecordIntervalDto {
  years: number;
  months: number;
  weeks: number;
  days: number;
}

export interface CustomerServiceRecordAssetInputDto {
  name: string;
  identifier: string;
  brand: string;
  model: string;
  serialNumber: string;
  observations: string | null;
}

export interface CustomerServiceRecordFileAttachmentViewDto {
  fileId: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface CustomerServiceRecordDocumentViewDto {
  referenceNumber: string | null;
  files: CustomerServiceRecordFileAttachmentViewDto[];
}

export interface CustomerServiceRecordAssetViewDto
  extends CustomerServiceRecordAssetInputDto {
  assetId: string;
  intakeConditionFiles: CustomerServiceRecordFileAttachmentViewDto[];
  deliveryConditionFiles: CustomerServiceRecordFileAttachmentViewDto[];
  reports: CustomerServiceRecordFileAttachmentViewDto[];
}

export interface CustomerServiceRecordCustomerInputDto {
  customerId: string;
  customerUserIds: string[];
}

export interface CustomerServiceRecordFollowUpRuleInputDto {
  interval: CustomerServiceRecordIntervalDto;
  recipientGroupIds: string[];
  ccRecipientGroupIds: string[];
}

export interface CustomerServiceRecordProviderInputDto {
  providerId: string;
  workOrderReference: string | null;
  deliveredToProviderAt: string | null;
  estimatedReturnInterval: CustomerServiceRecordIntervalDto;
  estimatedReturnAt: string | null;
  returnedFromProviderAt: string | null;
  statusPolicyId: string | null;
  notificationPolicyId: string | null;
  followUp: {
    enabled: boolean;
    rules: CustomerServiceRecordFollowUpRuleInputDto[];
  };
}

export interface CustomerServiceRecordCustomerDeliveryInputDto {
  receivedAt: string | null;
  estimatedDeliveryInterval: CustomerServiceRecordIntervalDto;
  estimatedDeliveryAt: string | null;
  deliveredToCustomerAt: string | null;
  statusPolicyId: string | null;
  notificationPolicyId: string | null;
}

export interface CreateCustomerServiceRecordDto {
  actorUserId: string;
  serviceTypeCode: string;
  requestedAt: string;
  observations: string | null;
  customer: CustomerServiceRecordCustomerInputDto;
  assets: CustomerServiceRecordAssetInputDto[];
}

export interface UpdateCustomerServiceRecordDetailsDto {
  recordId: string;
  actorUserId: string;
  serviceTypeCode: string;
  requestedAt: string;
  observations: string | null;
  operationalStatus: CustomerServiceRecordOperationalStatus;
}

export interface UpdateCustomerServiceRecordBillingStatusDto {
  recordId: string;
  actorUserId: string;
  billingStatus: CustomerServiceRecordBillingStatus;
  billingInstructions?: string | null;
}

export interface UpdateCustomerServiceRecordBillingInstructionsDto {
  recordId: string;
  actorUserId: string;
  billingInstructions: string | null;
}

export interface UpdateCustomerServiceRecordCustomerDto {
  recordId: string;
  actorUserId: string;
  customer: CustomerServiceRecordCustomerInputDto;
  customerDelivery: CustomerServiceRecordCustomerDeliveryInputDto;
}

export interface UpdateCustomerServiceRecordProviderDto {
  recordId: string;
  actorUserId: string;
  provider: CustomerServiceRecordProviderInputDto | null;
}

export interface UpdateCustomerServiceRecordAssetDto
  extends Partial<CustomerServiceRecordAssetInputDto> {
  recordId: string;
  assetId: string;
  actorUserId: string;
  intakeConditionFileIds?: string[];
  deliveryConditionFileIds?: string[];
  reportFileIds?: string[];
}

export const CUSTOMER_SERVICE_RECORD_DOCUMENT_TYPES = [
  'quotation',
  'purchase-order',
  'invoice',
  'other-files',
] as const;

export type CustomerServiceRecordDocumentType =
  (typeof CUSTOMER_SERVICE_RECORD_DOCUMENT_TYPES)[number];

export interface UpdateCustomerServiceRecordDocumentDto {
  recordId: string;
  actorUserId: string;
  documentType: CustomerServiceRecordDocumentType;
  referenceNumber?: string | null;
  fileIds: string[];
}

export interface DeleteCustomerServiceRecordDto {
  actorUserId: string;
  recordId: string;
}

export interface GetCustomerServiceRecordsDto extends PaginationParamsDto {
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
  billingStatus: CustomerServiceRecordBillingStatus | null;
  operationalStatus: CustomerServiceRecordOperationalStatus | null;
  serviceTypeCode: string | null;
  customerId: string | null;
  customerUserId: string | null;
  providerId: string | null;
  hasProvider: boolean | null;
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
  sortStrategy: CustomerServiceRecordSortStrategy | null;
  sorts: Array<{
    field:
      | 'service_number'
      | 'requested_at'
      | 'received_at'
      | 'estimated_customer_delivery_at'
      | 'provider_estimated_return_at'
      | 'operational_status'
      | 'created_at';
    direction: 'asc' | 'desc';
  }>;
}

export interface CustomerServiceRecordViewDto {
  id: string;
  sourceServicePackageRecordId: string | null;
  sourceServiceOrder: string | null;
  serviceNumber: number;
  serviceNumberDisplay: string;
  serviceType: { code: string; name: string };
  requestedAt: string;
  observations: string | null;
  customer: {
    customerId: string;
    customerName: string;
    users: Array<{ userId: string; name: string; email: string }>;
  };
  assets: CustomerServiceRecordAssetViewDto[];
  customerDelivery: any;
  provider: any;
  operationalStatus: CustomerServiceRecordOperationalStatus;
  billingStatus: CustomerServiceRecordBillingStatus;
  billingNotification: CustomerServiceRecordBillingNotificationProps;
  billingInstructions: string | null;
  attachmentsCount: number;
  quotation: CustomerServiceRecordDocumentViewDto;
  purchaseOrder: CustomerServiceRecordDocumentViewDto;
  invoice: CustomerServiceRecordDocumentViewDto;
  otherFiles: CustomerServiceRecordFileAttachmentViewDto[];
  createdAt: Date;
  updatedAt: Date | null;
}

export type GetCustomerServiceRecordsResultDto =
  PaginatedResultDto<CustomerServiceRecordViewDto>;
export type GetCustomerServiceRecordByIdResultDto =
  CustomerServiceRecordViewDto;
export type CreateCustomerServiceRecordResultDto = CustomerServiceRecordViewDto;
export type UpdateCustomerServiceRecordDetailsResultDto =
  CustomerServiceRecordViewDto;
export type UpdateCustomerServiceRecordCustomerResultDto =
  CustomerServiceRecordViewDto;
export type UpdateCustomerServiceRecordProviderResultDto =
  CustomerServiceRecordViewDto;
export type UpdateCustomerServiceRecordAssetResultDto =
  CustomerServiceRecordViewDto;
export type UpdateCustomerServiceRecordDocumentResultDto =
  CustomerServiceRecordViewDto;
export type UpdateCustomerServiceRecordBillingStatusResultDto =
  CustomerServiceRecordViewDto;
export type UpdateCustomerServiceRecordBillingInstructionsResultDto =
  CustomerServiceRecordViewDto;

export interface RefreshCustomerServiceRecordMaterializationsDto {
  cursor: string | null;
}
export interface RefreshCustomerServiceRecordMaterializationsResultDto {
  processedRecords: number;
  materializations: {
    customerDeliveryStatus: { refreshedRecords: number };
    customerDeliveryNotification: { refreshedRecords: number };
    providerStatus: { refreshedRecords: number };
    providerNotification: { refreshedRecords: number };
    providerFollowUp: { refreshedRecords: number };
  };
  durationMs: number;
  nextCursor: string | null;
}
