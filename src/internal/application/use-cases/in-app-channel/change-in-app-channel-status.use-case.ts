import { Inject, Injectable } from '@nestjs/common';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';
import {
  EntityNotFoundException,
  EntityNotFoundExceptionCode,
  InvalidValueException,
  InvalidValueExceptionCode,
} from '@domain/exceptions';
import {
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class ChangeInAppChannelStatusUseCase {
  constructor(
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
  ) {}

  async execute(
    channelId: string,
    status: InAppChannelStatus,
    actorUserId: string,
  ) {
    const channel = await this.channels.findById(channelId);
    if (!channel || channel.status === InAppChannelStatus.DELETED) {
      throw EntityNotFoundException.create(
        EntityNotFoundExceptionCode.IN_APP_CHANNEL,
        { channelId },
      );
    }
    if (
      status === InAppChannelStatus.ACTIVE &&
      channel.status !== InAppChannelStatus.ARCHIVED
    ) {
      throw InvalidValueException.create(InvalidValueExceptionCode.DEFAULT, {
        field: 'status',
        reason: 'NOT_ARCHIVED',
      });
    }
    if (
      status === InAppChannelStatus.ARCHIVED &&
      channel.status !== InAppChannelStatus.ACTIVE
    ) {
      throw InvalidValueException.create(InvalidValueExceptionCode.DEFAULT, {
        field: 'status',
        reason: 'NOT_ACTIVE',
      });
    }
    channel.changeStatus(status, actorUserId, new Date());
    return this.channels.save(channel);
  }
}
