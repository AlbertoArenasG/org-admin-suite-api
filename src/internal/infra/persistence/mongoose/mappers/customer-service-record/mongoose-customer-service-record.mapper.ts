import {
  CustomerServiceRecord,
  CustomerServiceRecordBillingNotificationProps,
  CustomerServiceRecordBillingStatus,
  CustomerServiceRecordDocumentProps,
  CustomerServiceRecordFileAttachmentCollectionProps,
  CustomerServiceRecordNotificationMaterializationProps,
  CustomerServiceRecordStatusMaterializationProps,
  CustomerServiceRecordInvoiceStatus,
} from '@domain/entities';
import { CustomerServiceRecordDocument } from '@infra/persistence/mongoose/schemas';

export class MongooseCustomerServiceRecordMapper {
  static toDomain(
    document: CustomerServiceRecordDocument | null,
  ): CustomerServiceRecord | null {
    if (!document) return null;
    const value = document as any;
    return new CustomerServiceRecord({
      id: value.customer_service_record_id,
      sourceServicePackageRecordId:
        value.source_service_package_record_id ?? null,
      sourceServiceOrder: value.source_service_order ?? null,
      serviceNumber: value.service_number,
      serviceNumberYear: value.service_number_year,
      serviceNumberDisplay: value.service_number_display,
      serviceTypeCode: value.service_type_code,
      serviceTypeName: value.service_type_name,
      requestedAt: value.requested_at,
      observations: value.observations ?? null,
      customer: {
        customerId: value.customer.customer_id,
        customerName: value.customer.customer_name,
        users: (value.customer.users ?? []).map((user: any) => ({
          userId: user.user_id,
          name: user.name,
          email: user.email,
        })),
      },
      assets: (value.assets ?? []).map((asset: any) => ({
        assetId: asset.asset_id,
        name: asset.name,
        identifier: asset.identifier,
        brand: asset.brand,
        model: asset.model,
        serialNumber: asset.serial_number,
        observations: asset.observations ?? null,
        intakeConditionFiles: this.toAttachmentCollection(
          asset.intake_condition_files,
        ),
        deliveryConditionFiles: this.toAttachmentCollection(
          asset.delivery_condition_files,
        ),
        reports: this.toAttachmentCollection(asset.reports),
      })),
      customerDelivery: this.toCustomerDelivery(value.customer_delivery),
      provider: value.provider ? this.toProvider(value.provider) : null,
      quotation: this.toDocumentReference(value.quotation),
      purchaseOrder: this.toDocumentReference(value.purchase_order),
      invoice: {
        ...this.toDocumentReference(value.invoice),
        paymentComplements: (value.invoice?.payment_complements ?? []).map(
          (item: any) => ({
            ...this.toDocumentReference(item),
            id: item.complement_id,
          }),
        ),
      },
      billing: {
        instructions: value.billing?.instructions ?? null,
        invoiceStatus:
          value.billing?.invoice_status ??
          (value.billing_status ===
          CustomerServiceRecordBillingStatus.NOT_SUBMITTED
            ? null
            : CustomerServiceRecordInvoiceStatus.PENDING),
        issuedAt: value.billing?.issued_at ?? null,
        deliveredAt: value.billing?.delivered_at ?? null,
        paymentTerm: value.billing?.payment_term
          ? this.toInterval(value.billing.payment_term)
          : null,
        estimatedPaymentAt: value.billing?.estimated_payment_at ?? null,
        paidAt: value.billing?.paid_at ?? null,
      },
      invoiceRevision: value.invoice_revision ?? 0,
      otherFiles: this.toAttachmentCollection(value.other_files),
      attachmentsCount: value.attachments_count ?? 0,
      customerVisibleAttachmentsCount:
        value.customer_visible_attachments_count ?? 0,
      status: value.status,
      operationalStatus: value.operational_status,
      billingStatus: value.billing_status,
      billingNotification: value.billing_notification
        ? {
            status: value.billing_notification.status,
            attemptedAt: value.billing_notification.attempted_at ?? null,
            sentAt: value.billing_notification.sent_at ?? null,
            failureReason: value.billing_notification.failure_reason ?? null,
          }
        : undefined,
      createdBy: value.created_by ?? null,
      updatedBy: value.updated_by ?? null,
      createdAt: value.createdAt,
      updatedAt: value.updatedAt,
    });
  }

  static toMongoose(record: CustomerServiceRecord): Record<string, unknown> {
    const value = record.currentState;
    return {
      source_service_package_record_id: record.sourceServicePackageRecordId,
      source_service_order: record.sourceServiceOrder,
      service_number: record.serviceNumber,
      service_number_year: record.serviceNumberYear,
      service_number_display: record.serviceNumberDisplay,
      service_type_code: record.serviceTypeCode,
      service_type_name: record.serviceTypeName,
      requested_at: record.requestedAt,
      observations: record.observations,
      customer: {
        customer_id: record.customer.customerId,
        customer_name: record.customer.customerName,
        users: record.customer.users.map((user) => ({
          user_id: user.userId,
          name: user.name,
          email: user.email,
        })),
      },
      assets: record.assets.map((asset) => ({
        asset_id: asset.assetId,
        name: asset.name,
        identifier: asset.identifier,
        brand: asset.brand,
        model: asset.model,
        serial_number: asset.serialNumber,
        observations: asset.observations,
        intake_condition_files: this.toMongooseAttachmentCollection(
          asset.intakeConditionFiles,
        ),
        delivery_condition_files: this.toMongooseAttachmentCollection(
          asset.deliveryConditionFiles,
        ),
        reports: this.toMongooseAttachmentCollection(asset.reports),
      })),
      customer_delivery: this.toMongooseCustomerDelivery(
        record.customerDelivery,
      ),
      provider: record.provider
        ? this.toMongooseProvider(record.provider)
        : null,
      quotation: this.toMongooseDocumentReference(record.quotation),
      purchase_order: this.toMongooseDocumentReference(record.purchaseOrder),
      invoice: {
        ...this.toMongooseDocumentReference(record.invoice),
        payment_complements: record.invoice.paymentComplements.map((item) => ({
          ...this.toMongooseDocumentReference(item),
          complement_id: item.id,
        })),
      },
      billing: {
        instructions: record.billing.instructions,
        invoice_status: record.billing.invoiceStatus,
        issued_at: record.billing.issuedAt,
        delivered_at: record.billing.deliveredAt,
        payment_term: record.billing.paymentTerm
          ? this.toMongooseInterval(record.billing.paymentTerm)
          : null,
        estimated_payment_at: record.billing.estimatedPaymentAt,
        paid_at: record.billing.paidAt,
      },
      invoice_revision: record.invoiceRevision,
      other_files: this.toMongooseAttachmentCollection(record.otherFiles),
      attachments_count: record.attachmentsCount,
      customer_visible_attachments_count:
        record.customerVisibleAttachmentsCount,
      status: record.status,
      operational_status: record.operationalStatus,
      billing_status: record.billingStatus,
      billing_notification: this.toMongooseBillingNotification(
        record.billingNotification,
      ),
      created_by: record.createdBy,
      updated_by: record.updatedBy,
      createdAt: value.createdAt,
      updatedAt: value.updatedAt,
    };
  }

  static toMongooseStatusMaterialization(
    materialization: CustomerServiceRecordStatusMaterializationProps | null,
  ) {
    if (!materialization) return null;
    return {
      source: materialization.source,
      code: materialization.code,
      effective_start_date: materialization.effectiveStartDate,
      label: materialization.label,
      label_key: materialization.labelKey,
      color_hex: materialization.colorHex,
      matched_rule: materialization.matchedRule
        ? {
            source_rule_id: materialization.matchedRule.sourceRuleId,
            start_offset: this.toMongooseInterval(
              materialization.matchedRule.startOffset,
            ),
          }
        : null,
      last_materialized_at: materialization.lastMaterializedAt,
    };
  }

  static toMongooseBillingNotification(
    notification: CustomerServiceRecordBillingNotificationProps,
  ) {
    return {
      status: notification.status,
      attempted_at: notification.attemptedAt,
      sent_at: notification.sentAt,
      failure_reason: notification.failureReason,
    };
  }

  static toMongooseNotificationMaterialization(
    materialization: CustomerServiceRecordNotificationMaterializationProps | null,
  ) {
    if (!materialization) return null;
    return {
      source: materialization.source,
      next_trigger_date: materialization.nextTriggerDate,
      last_triggered_at: materialization.lastTriggeredAt,
      materialized_rules_count: materialization.materializedRulesCount,
      materialized_rules: materialization.materializedRules.map((rule) => ({
        source_rule_id: rule.sourceRuleId,
        anchor: rule.anchor,
        start_offset: this.toMongooseInterval(rule.startOffset),
        trigger_mode: rule.triggerMode,
        repeat_every: rule.repeatEvery
          ? this.toMongooseInterval(rule.repeatEvery)
          : null,
        repeat_until: rule.repeatUntil,
        repeat_for: rule.repeatFor
          ? this.toMongooseInterval(rule.repeatFor)
          : null,
        trigger_events: rule.triggerEvents.map((event) => ({
          trigger_date: event.triggerDate,
          status: event.status,
          triggered_at: event.triggeredAt,
          failure_reason: event.failureReason,
        })),
        last_triggered_at: rule.lastTriggeredAt,
      })),
      last_materialized_at: materialization.lastMaterializedAt,
    };
  }

  private static toCustomerDelivery(value: any) {
    return {
      receivedAt: value.received_at ?? null,
      estimatedDeliveryInterval: this.toInterval(
        value.estimated_delivery_interval,
      ),
      estimatedDeliveryAt: value.estimated_delivery_at ?? null,
      deliveredToCustomerAt: value.delivered_to_customer_at ?? null,
      statusPolicyId: value.status_policy_id ?? null,
      notificationPolicyId: value.notification_policy_id ?? null,
      statusMaterialization: this.toStatusMaterialization(
        value.status_materialization,
      ),
      notificationMaterialization: this.toNotificationMaterialization(
        value.notification_materialization,
      ),
    };
  }

  private static toProvider(value: any) {
    return {
      providerId: value.provider_id,
      providerName: value.provider_name,
      workOrderReference: value.work_order_reference ?? null,
      deliveredToProviderAt: value.delivered_to_provider_at ?? null,
      estimatedReturnInterval: this.toInterval(value.estimated_return_interval),
      estimatedReturnAt: value.estimated_return_at ?? null,
      returnedFromProviderAt: value.returned_from_provider_at ?? null,
      statusPolicyId: value.status_policy_id ?? null,
      notificationPolicyId: value.notification_policy_id ?? null,
      followUp: {
        enabled: value.follow_up?.enabled ?? false,
        rules: (value.follow_up?.rules ?? []).map((rule: any) => ({
          ruleId: rule.rule_id,
          interval: this.toInterval(rule.interval),
          recipientGroupIds: rule.recipient_group_ids ?? [],
          ccRecipientGroupIds: rule.cc_recipient_group_ids ?? [],
        })),
      },
      statusMaterialization: this.toStatusMaterialization(
        value.status_materialization,
      ),
      notificationMaterialization: this.toNotificationMaterialization(
        value.notification_materialization,
      ),
      followUpMaterialization: (value.follow_up_materialization ?? []).map(
        (item: any) => ({
          source: item.source,
          sourceRuleId: item.source_rule_id,
          triggerDate: item.trigger_date,
          status: item.status,
          triggeredAt: item.triggered_at ?? null,
          failureReason: item.failure_reason ?? null,
          lastMaterializedAt: item.last_materialized_at,
        }),
      ),
    };
  }

  private static toStatusMaterialization(value: any) {
    if (!value) return null;
    return {
      source: value.source,
      code: value.code,
      effectiveStartDate: value.effective_start_date ?? null,
      label: value.label,
      labelKey: value.label_key ?? null,
      colorHex: value.color_hex,
      matchedRule: value.matched_rule
        ? {
            sourceRuleId: value.matched_rule.source_rule_id,
            startOffset: this.toInterval(value.matched_rule.start_offset),
          }
        : null,
      lastMaterializedAt: value.last_materialized_at,
    };
  }

  private static toNotificationMaterialization(value: any) {
    if (!value) return null;
    return {
      source: value.source,
      nextTriggerDate: value.next_trigger_date ?? null,
      lastTriggeredAt: value.last_triggered_at ?? null,
      materializedRulesCount: value.materialized_rules_count ?? 0,
      materializedRules: (value.materialized_rules ?? []).map((rule: any) => ({
        sourceRuleId: rule.source_rule_id,
        anchor: rule.anchor,
        startOffset: this.toInterval(rule.start_offset),
        triggerMode: rule.trigger_mode,
        repeatEvery: rule.repeat_every
          ? this.toInterval(rule.repeat_every)
          : null,
        repeatUntil: rule.repeat_until ?? null,
        repeatFor: rule.repeat_for ? this.toInterval(rule.repeat_for) : null,
        triggerEvents: (rule.trigger_events ?? []).map((event: any) => ({
          triggerDate: event.trigger_date,
          status: event.status,
          triggeredAt: event.triggered_at ?? null,
          failureReason: event.failure_reason ?? null,
        })),
        lastTriggeredAt: rule.last_triggered_at ?? null,
      })),
      lastMaterializedAt: value.last_materialized_at,
    };
  }

  private static toMongooseCustomerDelivery(value: any) {
    return {
      received_at: value.receivedAt,
      estimated_delivery_interval: this.toMongooseInterval(
        value.estimatedDeliveryInterval,
      ),
      estimated_delivery_at: value.estimatedDeliveryAt,
      delivered_to_customer_at: value.deliveredToCustomerAt,
      status_policy_id: value.statusPolicyId,
      notification_policy_id: value.notificationPolicyId,
      status_materialization: this.toMongooseStatusMaterialization(
        value.statusMaterialization,
      ),
      notification_materialization: this.toMongooseNotificationMaterialization(
        value.notificationMaterialization,
      ),
    };
  }

  private static toMongooseProvider(value: any) {
    return {
      provider_id: value.providerId,
      provider_name: value.providerName,
      work_order_reference: value.workOrderReference,
      delivered_to_provider_at: value.deliveredToProviderAt,
      estimated_return_interval: this.toMongooseInterval(
        value.estimatedReturnInterval,
      ),
      estimated_return_at: value.estimatedReturnAt,
      returned_from_provider_at: value.returnedFromProviderAt,
      status_policy_id: value.statusPolicyId,
      notification_policy_id: value.notificationPolicyId,
      follow_up: {
        enabled: value.followUp.enabled,
        rules: value.followUp.rules.map((rule: any) => ({
          rule_id: rule.ruleId,
          interval: this.toMongooseInterval(rule.interval),
          recipient_group_ids: rule.recipientGroupIds,
          cc_recipient_group_ids: rule.ccRecipientGroupIds,
        })),
      },
      status_materialization: this.toMongooseStatusMaterialization(
        value.statusMaterialization,
      ),
      notification_materialization: this.toMongooseNotificationMaterialization(
        value.notificationMaterialization,
      ),
      follow_up_materialization: value.followUpMaterialization.map(
        (item: any) => ({
          source: item.source,
          source_rule_id: item.sourceRuleId,
          trigger_date: item.triggerDate,
          status: item.status,
          triggered_at: item.triggeredAt,
          failure_reason: item.failureReason,
          last_materialized_at: item.lastMaterializedAt,
        }),
      ),
    };
  }

  private static toInterval(value: any) {
    return {
      years: value?.years ?? 0,
      months: value?.months ?? 0,
      weeks: value?.weeks ?? 0,
      days: value?.days ?? 0,
    };
  }
  private static toMongooseInterval(value: any) {
    return {
      years: value.years,
      months: value.months,
      weeks: value.weeks,
      days: value.days,
    };
  }

  private static toAttachmentCollection(
    value: any,
  ): CustomerServiceRecordFileAttachmentCollectionProps {
    return {
      files: (value?.files ?? []).map((file: any) => ({
        fileId: file.file_id,
        originalName: file.original_name,
        mimeType: file.mime_type,
        size: file.size,
        addedAt: file.added_at,
        addedBy: file.added_by,
      })),
      removedFiles: (value?.removed_files ?? []).map((file: any) => ({
        fileId: file.file_id,
        originalName: file.original_name,
        mimeType: file.mime_type,
        size: file.size,
        addedAt: file.added_at,
        addedBy: file.added_by,
        removedAt: file.removed_at,
        removedBy: file.removed_by,
      })),
    };
  }

  private static toDocumentReference(
    value: any,
  ): CustomerServiceRecordDocumentProps {
    return {
      ...this.toAttachmentCollection(value),
      referenceNumber: value?.reference_number ?? null,
    };
  }

  private static toMongooseAttachmentCollection(
    value: CustomerServiceRecordFileAttachmentCollectionProps,
  ) {
    return {
      files: value.files.map((file) => ({
        file_id: file.fileId,
        original_name: file.originalName,
        mime_type: file.mimeType,
        size: file.size,
        added_at: file.addedAt,
        added_by: file.addedBy,
      })),
      removed_files: value.removedFiles.map((file) => ({
        file_id: file.fileId,
        original_name: file.originalName,
        mime_type: file.mimeType,
        size: file.size,
        added_at: file.addedAt,
        added_by: file.addedBy,
        removed_at: file.removedAt,
        removed_by: file.removedBy,
      })),
    };
  }

  private static toMongooseDocumentReference(
    value: CustomerServiceRecordDocumentProps,
  ) {
    return {
      ...this.toMongooseAttachmentCollection(value),
      reference_number: value.referenceNumber,
    };
  }
}
