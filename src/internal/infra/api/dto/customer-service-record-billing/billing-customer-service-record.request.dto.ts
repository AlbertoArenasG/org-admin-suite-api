import {
  IsArray,
  IsDefined,
  IsEmpty,
  IsIn,
  IsEnum,
  IsInt,
  IsNotEmpty,
  Matches,
  Min,
  IsOptional,
  IsString,
  Validate,
  ValidateNested,
  ValidateIf,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  GetBillingCustomerServiceRecordsDto,
  UpdateBillingCustomerServiceRecordInvoiceDto,
  UpdateBillingCustomerServiceRecordStatusDto,
  UpdateBillingCustomerServiceRecordDetailsDto,
  UpdateBillingCustomerServiceRecordInvoiceStatusDto,
  UpdateBillingCustomerServiceRecordPurchaseOrderDto,
  CreateBillingCustomerServiceRecordPaymentComplementDto,
  UpdateBillingCustomerServiceRecordPaymentComplementDto,
} from '@application/dto/customer-service-record-billing';
import {
  CustomerServiceRecordBillingStatus,
  CustomerServiceRecordOperationalStatus,
  CustomerServiceRecordInvoiceStatus,
  BillingRecordCommentVisibility,
} from '@domain/entities';
import { PaginationRequestDto } from '@infra/api/dto/shared';

export class GetBillingCustomerServiceRecordsRequestDto extends PaginationRequestDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional() @IsString() service_number_display?: string;
  @IsOptional() @IsString() asset_name?: string;
  @IsOptional() @IsString() asset_identifier?: string;
  @IsOptional() @IsString() asset_brand?: string;
  @IsOptional() @IsString() asset_model?: string;
  @IsOptional() @IsString() asset_serial_number?: string;
  @IsOptional() @IsString() quotation_reference_number?: string;
  @IsOptional() @IsString() purchase_order_reference_number?: string;
  @IsOptional() @IsString() invoice_reference_number?: string;
  @IsOptional()
  @IsEnum(CustomerServiceRecordOperationalStatus)
  operational_status?: CustomerServiceRecordOperationalStatus;
  @IsOptional() @IsString() service_type_code?: string;
  @IsOptional() @IsString() customer_id?: string;
  @IsOptional() @IsString() customer_user_id?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) requested_at_from?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) requested_at_to?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) received_at_from?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) received_at_to?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  estimated_customer_delivery_at_from?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  estimated_customer_delivery_at_to?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  provider_estimated_return_at_from?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  provider_estimated_return_at_to?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  delivered_to_provider_at_from?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  delivered_to_provider_at_to?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  returned_from_provider_at_from?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  returned_from_provider_at_to?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  delivered_to_customer_at_from?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  delivered_to_customer_at_to?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) billing_issued_at_from?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) billing_issued_at_to?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  billing_delivered_at_from?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  billing_delivered_at_to?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  billing_estimated_payment_at_from?: string;
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  billing_estimated_payment_at_to?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) billing_paid_at_from?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) billing_paid_at_to?: string;

  @IsOptional()
  @IsIn([
    CustomerServiceRecordBillingStatus.SUBMITTED,
    CustomerServiceRecordBillingStatus.INVOICED,
  ])
  billing_status?:
    | CustomerServiceRecordBillingStatus.SUBMITTED
    | CustomerServiceRecordBillingStatus.INVOICED;

  toDomain(): GetBillingCustomerServiceRecordsDto {
    return {
      page: this.getPage(),
      perPage: this.getPerPage(),
      search: this.search ?? null,
      serviceNumberDisplay: this.service_number_display ?? null,
      assetName: this.asset_name ?? null,
      assetIdentifier: this.asset_identifier ?? null,
      assetBrand: this.asset_brand ?? null,
      assetModel: this.asset_model ?? null,
      assetSerialNumber: this.asset_serial_number ?? null,
      quotationReferenceNumber: this.quotation_reference_number ?? null,
      purchaseOrderReferenceNumber:
        this.purchase_order_reference_number ?? null,
      invoiceReferenceNumber: this.invoice_reference_number ?? null,
      operationalStatus: this.operational_status ?? null,
      serviceTypeCode: this.service_type_code ?? null,
      customerId: this.customer_id ?? null,
      customerUserId: this.customer_user_id ?? null,
      requestedAtFrom: this.requested_at_from ?? null,
      requestedAtTo: this.requested_at_to ?? null,
      receivedAtFrom: this.received_at_from ?? null,
      receivedAtTo: this.received_at_to ?? null,
      estimatedCustomerDeliveryAtFrom:
        this.estimated_customer_delivery_at_from ?? null,
      estimatedCustomerDeliveryAtTo:
        this.estimated_customer_delivery_at_to ?? null,
      providerEstimatedReturnAtFrom:
        this.provider_estimated_return_at_from ?? null,
      providerEstimatedReturnAtTo: this.provider_estimated_return_at_to ?? null,
      deliveredToProviderAtFrom: this.delivered_to_provider_at_from ?? null,
      deliveredToProviderAtTo: this.delivered_to_provider_at_to ?? null,
      returnedFromProviderAtFrom: this.returned_from_provider_at_from ?? null,
      returnedFromProviderAtTo: this.returned_from_provider_at_to ?? null,
      deliveredToCustomerAtFrom: this.delivered_to_customer_at_from ?? null,
      deliveredToCustomerAtTo: this.delivered_to_customer_at_to ?? null,
      billingIssuedAtFrom: this.billing_issued_at_from ?? null,
      billingIssuedAtTo: this.billing_issued_at_to ?? null,
      billingDeliveredAtFrom: this.billing_delivered_at_from ?? null,
      billingDeliveredAtTo: this.billing_delivered_at_to ?? null,
      billingEstimatedPaymentAtFrom:
        this.billing_estimated_payment_at_from ?? null,
      billingEstimatedPaymentAtTo: this.billing_estimated_payment_at_to ?? null,
      billingPaidAtFrom: this.billing_paid_at_from ?? null,
      billingPaidAtTo: this.billing_paid_at_to ?? null,
      billingStatus: this.billing_status ?? null,
    };
  }
}

export class CreateBillingCustomerServiceRecordCommentRequestDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  text!: string;

  @IsEnum(BillingRecordCommentVisibility)
  visibility!: BillingRecordCommentVisibility;
}

export class UpdateBillingCustomerServiceRecordStatusRequestDto {
  @IsDefined()
  @IsIn([
    CustomerServiceRecordBillingStatus.SUBMITTED,
    CustomerServiceRecordBillingStatus.INVOICED,
  ])
  billing_status!:
    | CustomerServiceRecordBillingStatus.SUBMITTED
    | CustomerServiceRecordBillingStatus.INVOICED;

  toDomain(
    recordId: string,
    actorUserId: string,
  ): UpdateBillingCustomerServiceRecordStatusDto {
    return { recordId, actorUserId, billingStatus: this.billing_status };
  }
}

export class UpdateBillingCustomerServiceRecordInvoiceRequestDto {
  @IsDefined()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  reference_number!: string | null;

  @IsDefined()
  @IsArray()
  @IsString({ each: true })
  file_ids!: string[];

  @IsEmpty()
  document_type?: never;

  @IsEmpty()
  documentType?: never;

  toDomain(
    recordId: string,
    actorUserId: string,
  ): UpdateBillingCustomerServiceRecordInvoiceDto {
    return {
      recordId,
      actorUserId,
      referenceNumber: this.reference_number,
      fileIds: this.file_ids,
    };
  }
}

class BillingPaymentTermRequestDto {
  @IsDefined() @IsInt() @Min(0) years!: number;
  @IsDefined() @IsInt() @Min(0) months!: number;
  @IsDefined() @IsInt() @Min(0) weeks!: number;
  @IsDefined() @IsInt() @Min(0) days!: number;
}

@ValidatorConstraint({ name: 'BillingLocalDate' })
class BillingLocalDateValidator implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
      return false;
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }
  defaultMessage(): string {
    return 'Must be a valid date in YYYY-MM-DD format';
  }
}

export class UpdateBillingCustomerServiceRecordDetailsRequestDto {
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @Validate(BillingLocalDateValidator)
  issued_at?: string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @Validate(BillingLocalDateValidator)
  delivered_at?: string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @ValidateNested()
  @Type(() => BillingPaymentTermRequestDto)
  payment_term?: BillingPaymentTermRequestDto | null;
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @Validate(BillingLocalDateValidator)
  estimated_payment_at?: string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @Validate(BillingLocalDateValidator)
  paid_at?: string | null;

  toDomain(
    recordId: string,
    actorUserId: string,
  ): UpdateBillingCustomerServiceRecordDetailsDto {
    return {
      recordId,
      actorUserId,
      changes: {
        ...(this.issued_at === undefined ? {} : { issuedAt: this.issued_at }),
        ...(this.delivered_at === undefined
          ? {}
          : { deliveredAt: this.delivered_at }),
        ...(this.payment_term === undefined
          ? {}
          : { paymentTerm: this.payment_term }),
        ...(this.estimated_payment_at === undefined
          ? {}
          : { estimatedPaymentAt: this.estimated_payment_at }),
        ...(this.paid_at === undefined ? {} : { paidAt: this.paid_at }),
      },
    };
  }
}

export class UpdateBillingCustomerServiceRecordInvoiceStatusRequestDto {
  @IsDefined()
  @IsEnum(CustomerServiceRecordInvoiceStatus)
  invoice_status!: CustomerServiceRecordInvoiceStatus;

  toDomain(
    recordId: string,
    actorUserId: string,
  ): UpdateBillingCustomerServiceRecordInvoiceStatusDto {
    return { recordId, actorUserId, invoiceStatus: this.invoice_status };
  }
}

export class UpdateBillingCustomerServiceRecordPurchaseOrderRequestDto extends UpdateBillingCustomerServiceRecordInvoiceRequestDto {
  toPurchaseOrderDomain(
    recordId: string,
    actorUserId: string,
  ): UpdateBillingCustomerServiceRecordPurchaseOrderDto {
    return super.toDomain(recordId, actorUserId);
  }
}

export class CreateBillingCustomerServiceRecordPaymentComplementRequestDto {
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsString()
  reference_number?: string | null;
  @IsDefined() @IsArray() @IsString({ each: true }) file_ids!: string[];

  toDomain(
    recordId: string,
    actorUserId: string,
  ): CreateBillingCustomerServiceRecordPaymentComplementDto {
    return {
      recordId,
      actorUserId,
      referenceNumber: this.reference_number ?? null,
      fileIds: this.file_ids,
    };
  }
  toUpdateDomain(
    recordId: string,
    complementId: string,
    actorUserId: string,
  ): UpdateBillingCustomerServiceRecordPaymentComplementDto {
    return { ...this.toDomain(recordId, actorUserId), complementId };
  }
}

export class UpdateBillingCustomerServiceRecordPaymentComplementRequestDto extends CreateBillingCustomerServiceRecordPaymentComplementRequestDto {
  @IsDefined()
  @ValidateIf((_, value) => value !== null)
  @IsString()
  reference_number!: string | null;
}
