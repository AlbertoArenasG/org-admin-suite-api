import { Inject, Injectable } from '@nestjs/common';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';
import {
  IInAppChannelEntryRepository,
  IInAppChannelEntryRepositoryToken,
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
  IInAppNotificationRepository,
  IInAppNotificationRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class ListInAppNotificationsUseCase {
  constructor(
    @Inject(IInAppNotificationRepositoryToken)
    private readonly notifications: IInAppNotificationRepository,
    @Inject(IInAppChannelEntryRepositoryToken)
    private readonly entries: IInAppChannelEntryRepository,
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
  ) {}
  async execute(input: { userId: string; page: number; perPage: number }) {
    const result = await this.notifications.listVisible(
      input.userId,
      input.page,
      input.perPage,
    );
    const entries = await this.entries.findByIds(
      result.items.flatMap((item) => item.entryIds),
    );
    const byId = new Map(entries.map((item) => [item.id, item]));
    const channels = await this.channels.findByIds([
      ...new Set(entries.map((entry) => entry.channelId)),
    ]);
    const byChannelId = new Map(
      channels
        .filter((channel) => channel.status === InAppChannelStatus.ACTIVE)
        .map((channel) => [channel.id, channel]),
    );
    return {
      items: result.items.map((notification) => ({
        notification,
        entries: notification.entryIds
          .map((id) => byId.get(id))
          .flatMap((entry) => {
            if (!entry) return [];
            const channel = byChannelId.get(entry.channelId);
            const member = channel?.member(input.userId);
            if (!channel || !member || entry.createdAt < member.visibleFrom)
              return [];
            return [{ entry, channelName: channel.name }];
          }),
      })),
      total: result.total,
      page: input.page,
      perPage: input.perPage,
    };
  }
}
