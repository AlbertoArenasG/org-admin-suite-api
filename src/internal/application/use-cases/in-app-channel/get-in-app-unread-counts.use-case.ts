import { Inject, Injectable } from '@nestjs/common';
import {
  IInAppChannelReadRepository,
  IInAppChannelReadRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class GetInAppUnreadCountsUseCase {
  constructor(
    @Inject(IInAppChannelReadRepositoryToken)
    private readonly reads: IInAppChannelReadRepository,
  ) {}
  execute(userId: string) {
    return this.reads.unreadCounts(userId);
  }
}
