import { Inject, Injectable } from '@nestjs/common';
import { AuthenticatedUserContextDto } from '@application/dto';
import { AuthorizationService } from '@application/services/authz/authorization.service';
import {
  InAppChannel,
  InAppChannelStatus,
} from '@domain/entities/in-app-channel';
import {
  AuthorizationException,
  EntityNotFoundException,
  EntityNotFoundExceptionCode,
} from '@domain/exceptions';
import {
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class InAppChannelAccessService {
  constructor(
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
    private readonly authorization: AuthorizationService,
  ) {}

  async readable(
    channelId: string,
    actor: AuthenticatedUserContextDto,
  ): Promise<{ channel: InAppChannel; visibleFrom: Date | null }> {
    const channel = await this.channels.findById(channelId);
    if (!channel || channel.status === InAppChannelStatus.DELETED) {
      throw EntityNotFoundException.create(
        EntityNotFoundExceptionCode.IN_APP_CHANNEL,
        { channelId },
      );
    }
    if (channel.status === InAppChannelStatus.ARCHIVED) {
      await this.authorization.ensurePermission(
        actor,
        'IN_APP_CHANNELS',
        'VIEW_ARCHIVED',
      );
      return { channel, visibleFrom: null };
    }
    if (
      await this.authorization.hasPermission(
        actor,
        'IN_APP_CHANNELS',
        'VIEW_ALL',
      )
    ) {
      return { channel, visibleFrom: null };
    }
    const member = channel.member(actor.userId);
    if (!member)
      throw AuthorizationException.rolePrivilegesInsufficient(actor.systemRole);
    return { channel, visibleFrom: member.visibleFrom };
  }
}
