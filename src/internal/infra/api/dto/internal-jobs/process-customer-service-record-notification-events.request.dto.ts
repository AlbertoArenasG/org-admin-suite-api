import { IsOptional, IsString } from 'class-validator';

export class ProcessCustomerServiceRecordNotificationEventsRequestDto {
  @IsOptional() @IsString() cursor?: string | null;
  toDomain() {
    return { cursor: this.cursor ?? null };
  }
}
