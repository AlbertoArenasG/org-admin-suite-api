export interface IInAppChannelReadRepository {
  findReadAt(userId: string, channelId: string): Promise<Date | null>;
  readThrough(userId: string, channelId: string, readAt: Date): Promise<Date>;
  unreadCounts(
    userId: string,
  ): Promise<Array<{ channelId: string; count: number }>>;
}

export const IInAppChannelReadRepositoryToken = Symbol(
  'IInAppChannelReadRepository',
);
