import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { AuthenticatedUserContextDto } from '@application/dto';
import { CreateInAppChannelUseCase } from '@application/use-cases/in-app-channel/create-in-app-channel.use-case';
import { UpdateInAppChannelUseCase } from '@application/use-cases/in-app-channel/update-in-app-channel.use-case';
import { ChangeInAppChannelStatusUseCase } from '@application/use-cases/in-app-channel/change-in-app-channel-status.use-case';
import { ReadInAppNotificationUseCase } from '@application/use-cases/in-app-channel/read-in-app-notification.use-case';
import { ReadInAppChannelUseCase } from '@application/use-cases/in-app-channel/read-in-app-channel.use-case';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';
import { BaseCommandHandler } from '@infra/cqrs/base-command.handler';

export class CreateInAppChannelCommand {
  constructor(
    public readonly input: Parameters<CreateInAppChannelUseCase['execute']>[0],
  ) {}
}
@CommandHandler(CreateInAppChannelCommand)
export class CreateInAppChannelHandler
  extends BaseCommandHandler<
    CreateInAppChannelCommand,
    Awaited<ReturnType<CreateInAppChannelUseCase['execute']>>
  >
  implements ICommandHandler<CreateInAppChannelCommand>
{
  constructor(private readonly useCase: CreateInAppChannelUseCase) {
    super();
  }
  execute(command: CreateInAppChannelCommand) {
    return this.run(command, () => this.useCase.execute(command.input));
  }
}

export class UpdateInAppChannelCommand {
  constructor(
    public readonly input: Parameters<UpdateInAppChannelUseCase['execute']>[0],
  ) {}
}
@CommandHandler(UpdateInAppChannelCommand)
export class UpdateInAppChannelHandler
  extends BaseCommandHandler<
    UpdateInAppChannelCommand,
    Awaited<ReturnType<UpdateInAppChannelUseCase['execute']>>
  >
  implements ICommandHandler<UpdateInAppChannelCommand>
{
  constructor(private readonly useCase: UpdateInAppChannelUseCase) {
    super();
  }
  execute(command: UpdateInAppChannelCommand) {
    return this.run(command, () => this.useCase.execute(command.input));
  }
}

export class ChangeInAppChannelStatusCommand {
  constructor(
    public readonly channelId: string,
    public readonly status: InAppChannelStatus,
    public readonly actorUserId: string,
  ) {}
}
@CommandHandler(ChangeInAppChannelStatusCommand)
export class ChangeInAppChannelStatusHandler
  extends BaseCommandHandler<
    ChangeInAppChannelStatusCommand,
    Awaited<ReturnType<ChangeInAppChannelStatusUseCase['execute']>>
  >
  implements ICommandHandler<ChangeInAppChannelStatusCommand>
{
  constructor(private readonly useCase: ChangeInAppChannelStatusUseCase) {
    super();
  }
  execute(command: ChangeInAppChannelStatusCommand) {
    return this.run(command, () =>
      this.useCase.execute(
        command.channelId,
        command.status,
        command.actorUserId,
      ),
    );
  }
}

export class ReadInAppNotificationCommand {
  constructor(
    public readonly notificationId: string,
    public readonly actor: AuthenticatedUserContextDto,
  ) {}
}

export class ReadInAppChannelCommand {
  constructor(
    public readonly channelId: string,
    public readonly actor: AuthenticatedUserContextDto,
  ) {}
}
@CommandHandler(ReadInAppChannelCommand)
export class ReadInAppChannelHandler
  extends BaseCommandHandler<
    ReadInAppChannelCommand,
    Awaited<ReturnType<ReadInAppChannelUseCase['execute']>>
  >
  implements ICommandHandler<ReadInAppChannelCommand>
{
  constructor(private readonly useCase: ReadInAppChannelUseCase) {
    super();
  }
  execute(command: ReadInAppChannelCommand) {
    return this.run(command, () =>
      this.useCase.execute(command.channelId, command.actor),
    );
  }
}
@CommandHandler(ReadInAppNotificationCommand)
export class ReadInAppNotificationHandler
  extends BaseCommandHandler<
    ReadInAppNotificationCommand,
    Awaited<ReturnType<ReadInAppNotificationUseCase['execute']>>
  >
  implements ICommandHandler<ReadInAppNotificationCommand>
{
  constructor(private readonly useCase: ReadInAppNotificationUseCase) {
    super();
  }
  execute(command: ReadInAppNotificationCommand) {
    return this.run(command, () =>
      this.useCase.execute(
        command.notificationId,
        command.actor.userId,
        command.actor.systemRole,
      ),
    );
  }
}
