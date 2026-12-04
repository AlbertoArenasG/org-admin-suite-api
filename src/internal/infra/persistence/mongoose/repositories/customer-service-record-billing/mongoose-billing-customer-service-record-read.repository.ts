import { Injectable } from '@nestjs/common';
import {
  CustomerServiceRecord,
  CustomerServiceRecordBillingStatus,
  CustomerServiceRecordInvoiceStatus,
  CustomerServiceRecordStatus,
} from '@domain/entities';
import {
  FindBillingCustomerServiceRecordsParams,
  IBillingCustomerServiceRecordReadRepository,
} from '@domain/ports/repositories/customer-service-record-billing';
import { buildAccentInsensitiveRegex } from '@src/common/utils';
import { MongooseCustomerServiceRecordBaseRepository } from '../customer-service-record/mongoose-customer-service-record-base.repository';

@Injectable()
export class MongooseBillingCustomerServiceRecordReadRepositoryImpl
  extends MongooseCustomerServiceRecordBaseRepository
  implements IBillingCustomerServiceRecordReadRepository
{
  async findOverdueCandidates(params: {
    today: string;
    after?: { createdAt: Date; recordId: string };
    limit: number;
  }) {
    const excluded = [
      CustomerServiceRecordInvoiceStatus.PAID,
      CustomerServiceRecordInvoiceStatus.CANCELLED,
      CustomerServiceRecordInvoiceStatus.REJECTED,
      CustomerServiceRecordInvoiceStatus.OVERDUE,
    ];
    const filter: Record<string, unknown> = {
      status: CustomerServiceRecordStatus.ACTIVE,
      billing_status: { $in: this.visible },
      'billing.invoice_status': { $nin: excluded },
      'billing.estimated_payment_at': { $type: 'string', $lt: params.today },
    };
    if (params.after)
      filter.$or = [
        { createdAt: { $gt: params.after.createdAt } },
        {
          createdAt: params.after.createdAt,
          customer_service_record_id: { $gt: params.after.recordId },
        },
      ];
    const documents = await this.customerServiceRecordModel
      .find(filter)
      .sort({ createdAt: 1, customer_service_record_id: 1 })
      .limit(params.limit)
      .session(this.transactionContext.getSession() ?? null)
      .exec();
    return {
      data: documents
        .map((document) => this.toDomain(document))
        .filter((record): record is CustomerServiceRecord => Boolean(record)),
    };
  }
  private readonly visible = [
    CustomerServiceRecordBillingStatus.SUBMITTED,
    CustomerServiceRecordBillingStatus.INVOICED,
  ];

  private buildFilter(
    params: FindBillingCustomerServiceRecordsParams,
  ): Record<string, unknown> {
    const filter: Record<string, unknown> = {
      status: CustomerServiceRecordStatus.ACTIVE,
      billing_status:
        params.billingStatus && this.visible.includes(params.billingStatus)
          ? params.billingStatus
          : { $in: this.visible },
    };
    if (params.search?.trim()) {
      const expression = {
        $regex: buildAccentInsensitiveRegex(params.search),
        $options: 'i',
      };
      filter.$or = [
        { service_number_display: expression },
        { service_type_name: expression },
        { 'customer.customer_name': expression },
        { 'provider.provider_name': expression },
        { 'assets.name': expression },
        { 'assets.identifier': expression },
        { 'assets.brand': expression },
        { 'assets.model': expression },
        { 'assets.serial_number': expression },
        { 'quotation.reference_number': expression },
        { 'purchase_order.reference_number': expression },
        { 'invoice.reference_number': expression },
      ];
    }
    const textFilters: Array<[string, string | null]> = [
      ['service_number_display', params.serviceNumberDisplay],
      ['assets.name', params.assetName],
      ['assets.identifier', params.assetIdentifier],
      ['assets.brand', params.assetBrand],
      ['assets.model', params.assetModel],
      ['assets.serial_number', params.assetSerialNumber],
      ['quotation.reference_number', params.quotationReferenceNumber],
      ['purchase_order.reference_number', params.purchaseOrderReferenceNumber],
      ['invoice.reference_number', params.invoiceReferenceNumber],
    ];
    for (const [field, value] of textFilters) {
      if (value?.trim())
        filter[field] = {
          $regex: buildAccentInsensitiveRegex(value.trim()),
          $options: 'i',
        };
    }
    if (params.operationalStatus)
      filter.operational_status = params.operationalStatus;
    if (params.serviceTypeCode)
      filter.service_type_code = params.serviceTypeCode;
    if (params.customerId) filter['customer.customer_id'] = params.customerId;
    if (params.customerUserId)
      filter['customer.users.user_id'] = params.customerUserId;
    const dateRanges: Array<[string, string | null, string | null]> = [
      ['requested_at', params.requestedAtFrom, params.requestedAtTo],
      [
        'customer_delivery.received_at',
        params.receivedAtFrom,
        params.receivedAtTo,
      ],
      [
        'customer_delivery.estimated_delivery_at',
        params.estimatedCustomerDeliveryAtFrom,
        params.estimatedCustomerDeliveryAtTo,
      ],
      [
        'provider.estimated_return_at',
        params.providerEstimatedReturnAtFrom,
        params.providerEstimatedReturnAtTo,
      ],
      [
        'provider.delivered_to_provider_at',
        params.deliveredToProviderAtFrom,
        params.deliveredToProviderAtTo,
      ],
      [
        'provider.returned_from_provider_at',
        params.returnedFromProviderAtFrom,
        params.returnedFromProviderAtTo,
      ],
      [
        'customer_delivery.delivered_to_customer_at',
        params.deliveredToCustomerAtFrom,
        params.deliveredToCustomerAtTo,
      ],
      [
        'billing.issued_at',
        params.billingIssuedAtFrom,
        params.billingIssuedAtTo,
      ],
      [
        'billing.delivered_at',
        params.billingDeliveredAtFrom,
        params.billingDeliveredAtTo,
      ],
      [
        'billing.estimated_payment_at',
        params.billingEstimatedPaymentAtFrom,
        params.billingEstimatedPaymentAtTo,
      ],
      ['billing.paid_at', params.billingPaidAtFrom, params.billingPaidAtTo],
    ];
    for (const [field, from, to] of dateRanges) {
      if (from || to)
        filter[field] = {
          ...(from ? { $gte: from } : {}),
          ...(to ? { $lte: to } : {}),
        };
    }
    return filter;
  }

  async *streamForExport(
    params: FindBillingCustomerServiceRecordsParams,
  ): AsyncIterable<CustomerServiceRecord> {
    const cursor = this.customerServiceRecordModel
      .find(this.buildFilter(params))
      .sort({ createdAt: -1, customer_service_record_id: 1 })
      .session(this.transactionContext.getSession() ?? null)
      .cursor();
    try {
      for await (const document of cursor) {
        const record = this.toDomain(document);
        if (record) yield record;
      }
    } finally {
      await cursor.close();
    }
  }

  async findAll(params: FindBillingCustomerServiceRecordsParams) {
    const filter = this.buildFilter(params);
    const [documents, total] = await Promise.all([
      this.customerServiceRecordModel
        .find(filter)
        .sort({ createdAt: -1, customer_service_record_id: 1 })
        .skip((params.page - 1) * params.perPage)
        .limit(params.perPage)
        .session(this.transactionContext.getSession() ?? null)
        .exec(),
      this.customerServiceRecordModel
        .countDocuments(filter)
        .session(this.transactionContext.getSession() ?? null)
        .exec(),
    ]);
    return {
      data: documents
        .map((document) => this.toDomain(document))
        .filter((record): record is CustomerServiceRecord => Boolean(record)),
      total,
    };
  }

  async findById(recordId: string) {
    const document = await this.customerServiceRecordModel
      .findOne({
        customer_service_record_id: recordId,
        status: CustomerServiceRecordStatus.ACTIVE,
        billing_status: { $in: this.visible },
      })
      .session(this.transactionContext.getSession() ?? null)
      .exec();
    return { data: this.toDomain(document) };
  }
}
