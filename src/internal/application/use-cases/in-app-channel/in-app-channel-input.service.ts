import { Inject, Injectable } from '@nestjs/common';
import { isInAppEventType } from '@application/services/in-app-channel/in-app-event-type.catalog';
import { UserStatus } from '@domain/entities';
import {
  InvalidValueException,
  InvalidValueExceptionCode,
} from '@domain/exceptions';
import {
  IUserReadRepository,
  IUserReadRepositoryToken,
} from '@domain/ports/repositories';

@Injectable()
export class InAppChannelInputService {
  constructor(
    @Inject(IUserReadRepositoryToken)
    private readonly users: IUserReadRepository,
  ) {}

  validateName(name: string): string {
    const trimmed = name.trim();
    if (!trimmed) {
      throw InvalidValueException.create(InvalidValueExceptionCode.DEFAULT, {
        field: 'name',
      });
    }
    return trimmed;
  }

  validateEventTypes(eventTypes: string[]): string[] {
    const unique = new Set(eventTypes);
    if (
      unique.size !== eventTypes.length ||
      eventTypes.some((item) => !isInAppEventType(item))
    ) {
      throw InvalidValueException.create(InvalidValueExceptionCode.DEFAULT, {
        field: 'event_types',
      });
    }
    return eventTypes;
  }

  async validateMembers(userIds: string[]): Promise<string[]> {
    const unique = new Set(userIds);
    if (unique.size !== userIds.length) {
      throw InvalidValueException.create(InvalidValueExceptionCode.DEFAULT, {
        field: 'member_user_ids',
      });
    }
    for (const userId of userIds) {
      const { data: user } = await this.users.findById(userId);
      if (!user || user.status !== UserStatus.ACTIVE) {
        throw InvalidValueException.create(InvalidValueExceptionCode.DEFAULT, {
          field: 'member_user_ids',
          userId,
        });
      }
    }
    return userIds;
  }
}
