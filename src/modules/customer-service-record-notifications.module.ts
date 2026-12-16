import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ProcessCustomerServiceRecordNotificationEventsUseCase } from '@application/use-cases/customer-service-record-notifications/process-customer-service-record-notification-events.use-case';
import { CustomerServiceRecordNotificationEventsController } from '@infra/api/controllers/internal-jobs/customer-service-record-notification-events.controller';
import { ProcessCustomerServiceRecordNotificationEventsHandler } from '@infra/cqrs/commands/internal-jobs/process-customer-service-record-notification-events.handler';
import { InAppChannelsModule } from './in-app-channels.module';

@Module({
  imports: [CqrsModule, InAppChannelsModule],
  controllers: [CustomerServiceRecordNotificationEventsController],
  providers: [
    ProcessCustomerServiceRecordNotificationEventsUseCase,
    ProcessCustomerServiceRecordNotificationEventsHandler,
  ],
})
export class CustomerServiceRecordNotificationsModule {}
