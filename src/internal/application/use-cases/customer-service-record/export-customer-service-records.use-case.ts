import { Inject, Injectable } from '@nestjs/common';
import { CustomerServiceRecordReportItemDto } from '@application/dto';
import {
  FindCustomerServiceRecordsParams,
  ICustomerServiceRecordReadRepository,
  ICustomerServiceRecordReadRepositoryToken,
} from '@domain/ports/repositories';

@Injectable()
export class ExportCustomerServiceRecordsUseCase {
  constructor(
    @Inject(ICustomerServiceRecordReadRepositoryToken)
    private readonly readRepository: ICustomerServiceRecordReadRepository,
  ) {}

  async *execute(
    input: FindCustomerServiceRecordsParams,
  ): AsyncIterable<CustomerServiceRecordReportItemDto> {
    for await (const record of this.readRepository.streamForExport(input)) {
      yield { record, billingComments: [] };
    }
  }
}
