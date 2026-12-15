import { Inject, Injectable } from '@nestjs/common';
import {
  IInAppChannelEntryRepository,
  IInAppChannelEntryRepositoryToken,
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
    return {
      items: result.items.map((notification) => ({
        notification,
        entries: notification.entryIds
          .map((id) => byId.get(id))
          .filter((entry) => entry !== undefined),
      })),
      total: result.total,
      page: input.page,
      perPage: input.perPage,
    };
  }
}
