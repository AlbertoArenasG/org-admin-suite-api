import { Inject, Injectable } from '@nestjs/common';
import { AuthenticatedUserContextDto } from '@application/dto';
import { InAppChannelAccessService } from '@application/services/in-app-channel/in-app-channel-access.service';
import {
  EntityNotFoundException,
  EntityNotFoundExceptionCode,
} from '@domain/exceptions';
import {
  IInAppChannelEntryRepository,
  IInAppChannelEntryRepositoryToken,
  IInAppChannelReadRepository,
  IInAppChannelReadRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class ListInAppEntryWindowUseCase {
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
    limit: number;
    anchorEntryId?: string;
    olderThan?: string;
    newerThan?: string;
  }) {
    const { channel, visibleFrom } = await this.access.readable(
      input.channelId,
      input.actor,
    );
    const window = await this.entries.window({
      channelId: input.channelId,
      visibleFrom,
      limit: input.limit,
      anchorEntryId: input.anchorEntryId,
      olderThan: input.olderThan,
      newerThan: input.newerThan,
    });
    if (!window) {
      throw EntityNotFoundException.create(
        EntityNotFoundExceptionCode.IN_APP_CHANNEL_ENTRY,
        { channelId: input.channelId },
      );
    }
    const member = channel.member(input.actor.userId);
    const readAt = member
      ? await this.reads.findReadAt(input.actor.userId, input.channelId)
      : null;
    return {
      entries: window.items.map((entry) => ({
        entry,
        readAt:
          readAt &&
          member &&
          entry.createdAt >= member.visibleFrom &&
          entry.createdAt <= readAt
            ? readAt
            : null,
      })),
      targetEntryId: window.targetEntryId,
      hasOlder: window.hasOlder,
      hasNewer: window.hasNewer,
      olderCursor: window.hasOlder
        ? (window.items[0]?.id ?? input.newerThan ?? null)
        : null,
      newerCursor: window.hasNewer
        ? (window.items[window.items.length - 1]?.id ?? input.olderThan ?? null)
        : null,
    };
  }
}
