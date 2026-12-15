import { InAppNotification } from '@domain/entities/in-app-channel';

export interface IInAppNotificationRepository {
  upsertEntry(
    userId: string,
    occurrenceId: string,
    entryId: string,
    createdAt: Date,
  ): Promise<InAppNotification>;
  findById(notificationId: string): Promise<InAppNotification | null>;
  findByOccurrences(
    userId: string,
    occurrenceIds: string[],
  ): Promise<InAppNotification[]>;
  listVisible(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{ items: InAppNotification[]; total: number }>;
  markRead(
    notificationId: string,
    userId: string,
    readAt: Date,
  ): Promise<InAppNotification | null>;
  unreadCounts(
    userId: string,
  ): Promise<Array<{ channelId: string; count: number }>>;
}
export const IInAppNotificationRepositoryToken = Symbol(
  'IInAppNotificationRepository',
);
