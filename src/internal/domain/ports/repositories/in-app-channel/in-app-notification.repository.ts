import { InAppNotification } from '@domain/entities/in-app-channel';

export interface IInAppNotificationRepository {
  upsertEntry(
    userId: string,
    occurrenceId: string,
    entryId: string,
    createdAt: Date,
  ): Promise<InAppNotification>;
  findById(notificationId: string): Promise<InAppNotification | null>;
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
  markReadForChannel(
    userId: string,
    channelId: string,
    visibleFrom: Date,
    readThroughAt: Date,
  ): Promise<void>;
}
export const IInAppNotificationRepositoryToken = Symbol(
  'IInAppNotificationRepository',
);
