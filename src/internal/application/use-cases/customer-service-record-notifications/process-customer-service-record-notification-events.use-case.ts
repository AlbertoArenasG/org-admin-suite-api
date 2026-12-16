import { Inject, Injectable } from '@nestjs/common';
import { genId } from '@src/common/utils';
import { PublishInAppEntryService } from '@application/services/in-app-channel/publish-in-app-entry.service';
import {
  CustomerServiceRecord,
  CustomerServiceRecordNotificationMaterializationProps,
  CustomerServiceRecordNotificationTriggerEventStatus,
} from '@domain/entities';
import {
  InternalJobException,
  InvalidValueException,
  InvalidValueExceptionCode,
} from '@domain/exceptions';
import {
  ICustomerServiceRecordReadRepository,
  ICustomerServiceRecordReadRepositoryToken,
  ICustomerServiceRecordWriteRepository,
  ICustomerServiceRecordWriteRepositoryToken,
  IInternalJobLockRepository,
  IInternalJobLockRepositoryToken,
} from '@domain/ports/repositories';

const JOB_NAME = 'customer_service_record_in_app_notifications';
const BATCH_SIZE = 100;
const LEASE_DURATION_MS = 5 * 60 * 1000;
type Commitment = 'CUSTOMER_DELIVERY' | 'PROVIDER_RETURN';
interface Cursor {
  createdAt: Date;
  recordId: string;
}

@Injectable()
export class ProcessCustomerServiceRecordNotificationEventsUseCase {
  constructor(
    @Inject(ICustomerServiceRecordReadRepositoryToken)
    private readonly records: ICustomerServiceRecordReadRepository,
    @Inject(ICustomerServiceRecordWriteRepositoryToken)
    private readonly writer: ICustomerServiceRecordWriteRepository,
    @Inject(IInternalJobLockRepositoryToken)
    private readonly locks: IInternalJobLockRepository,
    private readonly publisher: PublishInAppEntryService,
  ) {}

  async execute(input: { cursor: string | null }) {
    const startedAt = Date.now();
    const today = this.todayInMexicoCity();
    const after = this.decode(input.cursor);
    const executionId = genId();
    const lock = await this.locks.acquire({
      jobName: JOB_NAME,
      executionId,
      leaseDurationMs: LEASE_DURATION_MS,
    });
    if (!lock.acquired)
      throw InternalJobException.lockActive(lock.lockedUntil ?? new Date());
    try {
      const { data } = await this.records.findOperational({
        after,
        limit: BATCH_SIZE,
        notificationDueThrough: today,
      });
      let triggeredEvents = 0;
      let publishedEntries = 0;
      for (const record of data) {
        for (const commitment of [
          'CUSTOMER_DELIVERY',
          'PROVIDER_RETURN',
        ] as const) {
          const materialization =
            commitment === 'CUSTOMER_DELIVERY'
              ? record.customerDelivery.notificationMaterialization
              : record.provider?.notificationMaterialization;
          if (
            !materialization?.nextTriggerDate ||
            materialization.nextTriggerDate > today
          )
            continue;
          const counts = await this.processMaterialization({
            record,
            commitment,
            materialization,
            today,
          });
          triggeredEvents += counts.triggeredEvents;
          publishedEntries += counts.publishedEntries;
          await this.writer.refreshNotificationNextTriggerDate(
            record.id,
            commitment,
          );
        }
      }
      const last = data.at(-1);
      if (last && !last.createdAt)
        throw new Error(`Record ${last.id} is missing createdAt`);
      return {
        processedRecords: data.length,
        triggeredEvents,
        publishedEntries,
        nextCursor:
          data.length === BATCH_SIZE && last
            ? this.encode({ createdAt: last.createdAt!, recordId: last.id })
            : null,
        durationMs: Date.now() - startedAt,
      };
    } finally {
      await this.locks.release({ jobName: JOB_NAME, executionId });
    }
  }

  private async processMaterialization(input: {
    record: CustomerServiceRecord;
    commitment: Commitment;
    materialization: CustomerServiceRecordNotificationMaterializationProps;
    today: string;
  }) {
    let triggeredEvents = 0;
    let publishedEntries = 0;
    for (const rule of input.materialization.materializedRules) {
      for (const event of rule.triggerEvents) {
        if (
          event.status !==
            CustomerServiceRecordNotificationTriggerEventStatus.PENDING ||
          event.triggerDate > input.today
        )
          continue;
        const eventType =
          input.commitment === 'CUSTOMER_DELIVERY'
            ? 'CUSTOMER_SERVICE_RECORD_CUSTOMER_DELIVERY_DUE'
            : 'CUSTOMER_SERVICE_RECORD_PROVIDER_RETURN_DUE';
        const occurrenceId = [
          'customer-service-record',
          input.record.id,
          input.commitment,
          rule.sourceRuleId,
          event.triggerDate,
        ].join(':');
        const statusMaterialization =
          input.commitment === 'CUSTOMER_DELIVERY'
            ? input.record.customerDelivery.statusMaterialization
            : input.record.provider?.statusMaterialization;
        const serviceNumber = input.record.serviceNumberDisplay;
        const published = await this.publisher.publish({
          occurrenceId,
          eventType,
          content:
            input.commitment === 'CUSTOMER_DELIVERY'
              ? `Servicio ${serviceNumber}: aviso de entrega al cliente (${event.triggerDate}).`
              : `Servicio ${serviceNumber}: aviso de retorno del proveedor (${event.triggerDate}).`,
          formattedContent: `**Folio:** \`${serviceNumber}\`  \n**Fecha del aviso:** ${event.triggerDate}`,
          origin: { type: 'CUSTOMER_SERVICE_RECORD', id: input.record.id },
          metadata: {
            commitment: input.commitment,
            source_rule_id: rule.sourceRuleId,
            trigger_date: event.triggerDate,
            ...(statusMaterialization
              ? {
                  follow_up_status: {
                    code: statusMaterialization.code,
                    label: statusMaterialization.label,
                    color_hex: statusMaterialization.colorHex,
                  },
                }
              : {}),
          },
        });
        if (published.entryIds.length === 0) continue;
        if (
          await this.writer.markNotificationTriggerEvent({
            recordId: input.record.id,
            commitment: input.commitment,
            ruleId: rule.sourceRuleId,
            triggerDate: event.triggerDate,
            triggeredAt: new Date(),
          })
        ) {
          triggeredEvents++;
          publishedEntries += published.entryIds.length;
        }
      }
    }
    return { triggeredEvents, publishedEntries };
  }

  private todayInMexicoCity(): string {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Mexico_City',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const part = (type: string) =>
      parts.find((value) => value.type === type)!.value;
    return `${part('year')}-${part('month')}-${part('day')}`;
  }

  private decode(value: string | null): Cursor | undefined {
    if (!value) return undefined;
    try {
      const payload = JSON.parse(
        Buffer.from(value, 'base64url').toString('utf8'),
      );
      const createdAt = new Date(payload.createdAt);
      if (
        Number.isNaN(createdAt.getTime()) ||
        typeof payload.recordId !== 'string' ||
        !payload.recordId
      )
        throw new Error();
      return { createdAt, recordId: payload.recordId };
    } catch {
      throw InvalidValueException.create(InvalidValueExceptionCode.DEFAULT, {
        field: 'cursor',
      });
    }
  }

  private encode(value: Cursor): string {
    return Buffer.from(
      JSON.stringify({
        createdAt: value.createdAt.toISOString(),
        recordId: value.recordId,
      }),
    ).toString('base64url');
  }
}
