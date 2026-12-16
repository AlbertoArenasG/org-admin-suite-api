import { Inject, Injectable } from '@nestjs/common';
import { AuthenticatedUserContextDto } from '@application/dto';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';
import {
  AuthorizationException,
  EntityNotFoundException,
  EntityNotFoundExceptionCode,
} from '@domain/exceptions';
import {
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
  IInAppChannelReadRepository,
  IInAppChannelReadRepositoryToken,
  IInAppNotificationRepository,
  IInAppNotificationRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class ReadInAppChannelUseCase {
  constructor(
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
    @Inject(IInAppChannelReadRepositoryToken)
    private readonly reads: IInAppChannelReadRepository,
    @Inject(IInAppNotificationRepositoryToken)
    private readonly notifications: IInAppNotificationRepository,
  ) {}

  async execute(channelId: string, actor: AuthenticatedUserContextDto) {
    const channel = await this.channels.findById(channelId);
    if (!channel || channel.status === InAppChannelStatus.DELETED) {
      throw EntityNotFoundException.create(
        EntityNotFoundExceptionCode.IN_APP_CHANNEL,
        { channelId },
      );
    }
    const member = channel.member(actor.userId);
    if (channel.status !== InAppChannelStatus.ACTIVE || !member) {
      throw AuthorizationException.rolePrivilegesInsufficient(actor.systemRole);
    }
    const readAt = await this.reads.readThrough(
      actor.userId,
      channelId,
      new Date(),
    );
    await this.notifications.markReadForChannel(
      actor.userId,
      channelId,
      member.visibleFrom,
      readAt,
    );
    return { channelId, readAt };
  }
}
