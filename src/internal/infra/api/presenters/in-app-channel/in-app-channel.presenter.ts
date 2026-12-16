import { Injectable } from '@nestjs/common';
import {
  InAppChannel,
  InAppChannelEntry,
  InAppNotification,
} from '@domain/entities/in-app-channel';

@Injectable()
export class InAppChannelPresenter {
  channel(item: InAppChannel) {
    return {
      id: item.id,
      name: item.name,
      description: item.description,
      event_types: item.eventTypes,
      notifications_enabled: item.notificationsEnabled,
      status: item.status,
      members: item.members.map((member) => ({
        user_id: member.userId,
        visible_from: member.visibleFrom,
      })),
      created_by: item.createdBy,
      updated_by: item.updatedBy,
      created_at: item.createdAt,
      updated_at: item.updatedAt,
    };
  }
  entry(item: InAppChannelEntry) {
    return {
      id: item.id,
      channel_id: item.channelId,
      occurrence_id: item.occurrenceId,
      content: item.content,
      formatted_content: item.formattedContent,
      event_type: item.eventType,
      actor_user_id: item.actorUserId,
      author_user_id: item.authorUserId,
      origin: item.origin,
      metadata: item.metadata,
      created_at: item.createdAt,
    };
  }
  notification(item: InAppNotification) {
    return {
      id: item.id,
      occurrence_id: item.occurrenceId,
      entry_ids: item.entryIds,
      read_at: item.readAt,
      created_at: item.createdAt,
    };
  }
}
