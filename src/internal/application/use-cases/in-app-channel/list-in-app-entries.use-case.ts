import { Inject, Injectable } from '@nestjs/common';
import { AuthenticatedUserContextDto } from '@application/dto';
import { InAppChannelAccessService } from '@application/services/in-app-channel/in-app-channel-access.service';
import {
  IInAppChannelEntryRepository,
  IInAppChannelEntryRepositoryToken,
  IInAppNotificationRepository,
  IInAppNotificationRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class ListInAppEntriesUseCase {
  constructor(
    private readonly access: InAppChannelAccessService,
    @Inject(IInAppChannelEntryRepositoryToken)
    private readonly entries: IInAppChannelEntryRepository,
    @Inject(IInAppNotificationRepositoryToken)
    private readonly notifications: IInAppNotificationRepository,
  ) {}
  async execute(input: {
    channelId: string;
    actor: AuthenticatedUserContextDto;
    page: number;
    perPage: number;
  }) {
    const { visibleFrom } = await this.access.readable(
      input.channelId,
      input.actor,
    );
    const result = await this.entries.list({
      channelId: input.channelId,
      visibleFrom,
      page: input.page,
      perPage: input.perPage,
    });
    const personal = await this.notifications.findByOccurrences(
      input.actor.userId,
      result.items.map((item) => item.occurrenceId),
    );
    const byOccurrence = new Map(
      personal.map((item) => [item.occurrenceId, item]),
    );
    return {
      items: result.items.map((entry) => ({
        entry,
        readAt: byOccurrence.get(entry.occurrenceId)?.readAt ?? null,
      })),
      total: result.total,
      page: input.page,
      perPage: input.perPage,
    };
  }
}
