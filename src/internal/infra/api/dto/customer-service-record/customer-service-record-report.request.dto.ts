import { IsIn } from 'class-validator';
import { CustomerServiceRecordReportKind } from '@infra/reports/customer-service-record-report-columns';

export class CustomerServiceRecordReportKindRequestDto {
  @IsIn(['services', 'receivables'])
  reportKind!: CustomerServiceRecordReportKind;
}
