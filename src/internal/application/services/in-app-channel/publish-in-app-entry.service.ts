import { Inject, Injectable } from '@nestjs/common';
import { InAppChannelEntry } from '@domain/entities/in-app-channel';
import {
  InvalidValueException,
  InvalidValueExceptionCode,
} from '@domain/exceptions';
import {
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
  IInAppChannelEntryRepository,
  IInAppChannelEntryRepositoryToken,
  IInAppNotificationRepository,
  IInAppNotificationRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';
import { isInAppEventType } from './in-app-event-type.catalog';

export interface PublishInAppEntryInput {
  occurrenceId: string;
  eventType: string;
  content: string;
  formattedContent?: string | null;
  actorUserId?: string | null;
  origin?: { type: string; id: string } | null;
  metadata?: Record<string, unknown> | null;
}

@Injectable()
export class PublishInAppEntryService {
  constructor(
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
    @Inject(IInAppChannelEntryRepositoryToken)
    private readonly entries: IInAppChannelEntryRepository,
    @Inject(IInAppNotificationRepositoryToken)
    private readonly notifications: IInAppNotificationRepository,
  ) {}

  async publish(
    input: PublishInAppEntryInput,
  ): Promise<{ entryIds: string[]; recipientCount: number }> {
    if (
      !input.occurrenceId.trim() ||
      !input.content.trim() ||
      !isInAppEventType(input.eventType)
    ) {
      throw InvalidValueException.create(InvalidValueExceptionCode.DEFAULT, {
        reason: 'INVALID_IN_APP_EVENT_PUBLICATION',
      });
    }
    const channels = await this.channels.findActiveByEventType(input.eventType);
    const recipients = new Set<string>();
    const entryIds: string[] = [];
    const now = new Date();

    for (const channel of channels) {
      const entry = await this.entries.upsert(
        new InAppChannelEntry({
          channelId: channel.id,
          occurrenceId: input.occurrenceId,
          content: input.content.trim(),
          formattedContent: input.formattedContent ?? null,
          eventType: input.eventType,
          actorUserId: input.actorUserId ?? null,
          authorUserId: null,
          origin: input.origin ?? null,
          metadata: input.metadata ?? null,
          createdAt: now,
        }),
      );
      entryIds.push(entry.id);
      if (!channel.notificationsEnabled) continue;
      for (const member of channel.members) {
        if (entry.createdAt < member.visibleFrom) continue;
        await this.notifications.upsertEntry(
          member.userId,
          input.occurrenceId,
          entry.id,
          now,
        );
        recipients.add(member.userId);
      }
    }
    return { entryIds, recipientCount: recipients.size };
  }
}
