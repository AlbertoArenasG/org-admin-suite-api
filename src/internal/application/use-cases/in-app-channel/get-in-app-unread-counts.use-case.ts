import { Inject, Injectable } from '@nestjs/common';
import {
  IInAppNotificationRepository,
  IInAppNotificationRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';

@Injectable()
export class GetInAppUnreadCountsUseCase {
  constructor(
    @Inject(IInAppNotificationRepositoryToken)
    private readonly notifications: IInAppNotificationRepository,
  ) {}
  execute(userId: string) {
    return this.notifications.unreadCounts(userId);
  }
}
