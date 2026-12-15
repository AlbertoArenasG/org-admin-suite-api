import { Inject, Injectable } from '@nestjs/common';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';
import {
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class ListInAppChannelsUseCase {
  constructor(
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
  ) {}
  async execute(input: {
    mode: 'member' | 'all' | 'archived';
    userId: string;
    page: number;
    perPage: number;
  }) {
    const result = await this.channels.list({
      status:
        input.mode === 'archived'
          ? InAppChannelStatus.ARCHIVED
          : InAppChannelStatus.ACTIVE,
      ...(input.mode === 'member' ? { userId: input.userId } : {}),
      page: input.page,
      perPage: input.perPage,
    });
    return { ...result, page: input.page, perPage: input.perPage };
  }
}
