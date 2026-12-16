import { Inject, Injectable } from '@nestjs/common';
import { AuthenticatedUserContextDto } from '@application/dto';
import { InAppChannelAccessService } from '@application/services/in-app-channel/in-app-channel-access.service';
import {
  IInAppChannelEntryRepository,
  IInAppChannelEntryRepositoryToken,
  IInAppChannelReadRepository,
  IInAppChannelReadRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class ListInAppEntriesUseCase {
  constructor(
    private readonly access: InAppChannelAccessService,
    @Inject(IInAppChannelEntryRepositoryToken)
    private readonly entries: IInAppChannelEntryRepository,
    @Inject(IInAppChannelReadRepositoryToken)
    private readonly reads: IInAppChannelReadRepository,
  ) {}
  async execute(input: {
    channelId: string;
    actor: AuthenticatedUserContextDto;
    page: number;
    perPage: number;
  }) {
    const { channel, visibleFrom } = await this.access.readable(
      input.channelId,
      input.actor,
    );
    const result = await this.entries.list({
      channelId: input.channelId,
      visibleFrom,
      page: input.page,
      perPage: input.perPage,
    });
    const member = channel.member(input.actor.userId);
    const readAt = member
      ? await this.reads.findReadAt(input.actor.userId, input.channelId)
      : null;
    return {
      items: result.items.map((entry) => ({
        entry,
        readAt:
          readAt &&
          member &&
          entry.createdAt >= member.visibleFrom &&
          entry.createdAt <= readAt
            ? readAt
            : null,
      })),
      total: result.total,
      page: input.page,
      perPage: input.perPage,
    };
  }
}
