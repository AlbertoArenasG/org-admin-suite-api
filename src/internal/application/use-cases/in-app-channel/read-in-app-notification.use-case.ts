import { Inject, Injectable } from '@nestjs/common';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';
import {
  AuthorizationException,
  EntityNotFoundException,
  EntityNotFoundExceptionCode,
} from '@domain/exceptions';
import {
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
  IInAppChannelEntryRepository,
  IInAppChannelEntryRepositoryToken,
  IInAppNotificationRepository,
  IInAppNotificationRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';
import { SystemRole } from '@domain/entities';

@Injectable()
export class ReadInAppNotificationUseCase {
  constructor(
    @Inject(IInAppNotificationRepositoryToken)
    private readonly notifications: IInAppNotificationRepository,
    @Inject(IInAppChannelEntryRepositoryToken)
    private readonly entries: IInAppChannelEntryRepository,
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
  ) {}

  async execute(
    notificationId: string,
    userId: string,
    systemRole: SystemRole,
  ) {
    const notification = await this.notifications.findById(notificationId);
    if (!notification || notification.userId !== userId) {
      throw EntityNotFoundException.create(
        EntityNotFoundExceptionCode.IN_APP_NOTIFICATION,
        { notificationId },
      );
    }
    const entries = await this.entries.findByIds(notification.entryIds);
    let visible = false;
    for (const entry of entries) {
      const channel = await this.channels.findById(entry.channelId);
      const member = channel?.member(userId);
      if (
        channel?.status === InAppChannelStatus.ACTIVE &&
        member &&
        entry.createdAt >= member.visibleFrom
      ) {
        visible = true;
        break;
      }
    }
    if (!visible)
      throw AuthorizationException.rolePrivilegesInsufficient(systemRole);
    return this.notifications.markRead(notificationId, userId, new Date());
  }
}
