import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { ProcessCustomerServiceRecordNotificationEventsRequestDto } from '@infra/api/dto/internal-jobs/process-customer-service-record-notification-events.request.dto';
import { InternalJobsAuthGuard } from '@infra/api/guards';
import { ApiResponseBuilder } from '@infra/api/responses/api-response.builder';
import { ProcessCustomerServiceRecordNotificationEventsCommand } from '@infra/cqrs/commands/internal-jobs/process-customer-service-record-notification-events.handler';
import { SuccessMessageService } from '@infra/i18n/services/success-message.service';

@Controller('v1/internal-jobs/customer-service-records/notifications')
@UseGuards(InternalJobsAuthGuard)
export class CustomerServiceRecordNotificationEventsController {
  constructor(
    private readonly commands: CommandBus,
    private readonly success: SuccessMessageService,
  ) {}

  @Post('process')
  @HttpCode(HttpStatus.OK)
  async process(
    @Body() body: ProcessCustomerServiceRecordNotificationEventsRequestDto,
  ) {
    const result = await this.commands.execute(
      new ProcessCustomerServiceRecordNotificationEventsCommand(
        body.toDomain(),
      ),
    );
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.success.getMsg('DEFAULT'))
      .withData({
        processed_records: result.processedRecords,
        triggered_events: result.triggeredEvents,
        published_entries: result.publishedEntries,
        next_cursor: result.nextCursor,
        duration_ms: result.durationMs,
      })
      .withStatus(HttpStatus.OK)
      .build();
  }
}
