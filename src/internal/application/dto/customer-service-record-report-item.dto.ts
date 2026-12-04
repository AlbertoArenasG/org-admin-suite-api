import { CustomerServiceRecord } from '@domain/entities';

export interface CustomerServiceRecordReportItemDto {
  record: CustomerServiceRecord;
  billingComments: string[];
}
