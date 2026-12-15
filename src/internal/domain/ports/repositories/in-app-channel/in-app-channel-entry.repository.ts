import { InAppChannelEntry } from '@domain/entities/in-app-channel';

export interface IInAppChannelEntryRepository {
  upsert(entry: InAppChannelEntry): Promise<InAppChannelEntry>;
  list(input: {
    channelId: string;
    visibleFrom: Date | null;
    page: number;
    perPage: number;
  }): Promise<{ items: InAppChannelEntry[]; total: number }>;
  findByIds(entryIds: string[]): Promise<InAppChannelEntry[]>;
}
export const IInAppChannelEntryRepositoryToken = Symbol(
  'IInAppChannelEntryRepository',
);
