import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ProcessCustomerServiceRecordNotificationEventsUseCase } from '@application/use-cases/customer-service-record-notifications/process-customer-service-record-notification-events.use-case';
import { BaseCommandHandler } from '@infra/cqrs/base-command.handler';

export class ProcessCustomerServiceRecordNotificationEventsCommand {
  constructor(public readonly input: { cursor: string | null }) {}
}

@CommandHandler(ProcessCustomerServiceRecordNotificationEventsCommand)
export class ProcessCustomerServiceRecordNotificationEventsHandler
  extends BaseCommandHandler<
    ProcessCustomerServiceRecordNotificationEventsCommand,
    Awaited<
      ReturnType<
        ProcessCustomerServiceRecordNotificationEventsUseCase['execute']
      >
    >
  >
  implements
    ICommandHandler<ProcessCustomerServiceRecordNotificationEventsCommand>
{
  constructor(
    private readonly useCase: ProcessCustomerServiceRecordNotificationEventsUseCase,
  ) {
    super();
  }
  execute(command: ProcessCustomerServiceRecordNotificationEventsCommand) {
    return this.run(command, () => this.useCase.execute(command.input));
  }
}
