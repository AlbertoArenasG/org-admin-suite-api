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
  window(input: {
    channelId: string;
    visibleFrom: Date | null;
    limit: number;
    anchorEntryId?: string;
    olderThan?: string;
    newerThan?: string;
  }): Promise<{
    items: InAppChannelEntry[];
    targetEntryId: string | null;
    hasOlder: boolean;
    hasNewer: boolean;
  } | null>;
}
export const IInAppChannelEntryRepositoryToken = Symbol(
  'IInAppChannelEntryRepository',
);
