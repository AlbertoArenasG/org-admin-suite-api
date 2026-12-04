import { Inject, Injectable } from '@nestjs/common';
import { CustomerServiceRecordReportItemDto } from '@application/dto';
import {
  FindBillingCustomerServiceRecordsParams,
  IBillingCustomerServiceRecordReadRepository,
  IBillingCustomerServiceRecordReadRepositoryToken,
  IBillingRecordCommentRepository,
  IBillingRecordCommentRepositoryToken,
} from '@domain/ports/repositories/customer-service-record-billing';

@Injectable()
export class ExportBillingCustomerServiceRecordsUseCase {
  constructor(
    @Inject(IBillingCustomerServiceRecordReadRepositoryToken)
    private readonly readRepository: IBillingCustomerServiceRecordReadRepository,
    @Inject(IBillingRecordCommentRepositoryToken)
    private readonly commentRepository: IBillingRecordCommentRepository,
  ) {}

  async *execute(
    input: FindBillingCustomerServiceRecordsParams,
    includeComments: boolean,
  ): AsyncIterable<CustomerServiceRecordReportItemDto> {
    const batch: CustomerServiceRecordReportItemDto[] = [];
    const flush = async function* (
      items: CustomerServiceRecordReportItemDto[],
      commentsRepository: IBillingRecordCommentRepository,
    ): AsyncIterable<CustomerServiceRecordReportItemDto> {
      if (includeComments) {
        const comments = await commentsRepository.findAllForRecordIds(
          items.map((item) => item.record.id),
        );
        const byRecord = new Map<string, string[]>();
        for (const comment of comments) {
          const texts = byRecord.get(comment.recordId) ?? [];
          texts.push(comment.text);
          byRecord.set(comment.recordId, texts);
        }
        for (const item of items)
          item.billingComments = byRecord.get(item.record.id) ?? [];
      }
      for (const item of items) yield item;
    };
    for await (const record of this.readRepository.streamForExport(input)) {
      batch.push({ record, billingComments: [] });
      if (batch.length === 100) {
        yield* flush(batch, this.commentRepository);
        batch.length = 0;
      }
    }
    if (batch.length) yield* flush(batch, this.commentRepository);
  }
}
