import {
  InAppChannel,
  InAppChannelStatus,
} from '@domain/entities/in-app-channel';

export interface IInAppChannelRepository {
  create(channel: InAppChannel): Promise<InAppChannel>;
  save(channel: InAppChannel): Promise<InAppChannel>;
  findById(channelId: string): Promise<InAppChannel | null>;
  findByIds(channelIds: string[]): Promise<InAppChannel[]>;
  list(input: {
    status: InAppChannelStatus;
    userId?: string;
    page: number;
    perPage: number;
  }): Promise<{ items: InAppChannel[]; total: number }>;
  findActiveByEventType(eventType: string): Promise<InAppChannel[]>;
}
export const IInAppChannelRepositoryToken = Symbol('IInAppChannelRepository');
