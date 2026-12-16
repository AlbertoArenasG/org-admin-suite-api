import { Inject, Injectable } from '@nestjs/common';
import {
  InAppChannel,
  InAppChannelStatus,
} from '@domain/entities/in-app-channel';
import {
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';
import { InAppChannelInputService } from './in-app-channel-input.service';

@Injectable()
export class CreateInAppChannelUseCase {
  constructor(
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
    private readonly inputRules: InAppChannelInputService,
  ) {}

  async execute(input: {
    name: string;
    description: string | null;
    eventTypes: string[];
    notificationsEnabled?: boolean;
    memberUserIds: string[];
    actorUserId: string;
  }) {
    const now = new Date();
    const [eventTypes, memberUserIds] = await Promise.all([
      this.inputRules.validateEventTypes(input.eventTypes),
      this.inputRules.validateMembers(input.memberUserIds),
    ]);
    const channel = new InAppChannel({
      name: this.inputRules.validateName(input.name),
      description: input.description?.trim() || null,
      eventTypes,
      notificationsEnabled: input.notificationsEnabled ?? false,
      members: memberUserIds.map((userId) => ({ userId, visibleFrom: now })),
      status: InAppChannelStatus.ACTIVE,
      createdBy: input.actorUserId,
      updatedBy: input.actorUserId,
      createdAt: now,
      updatedAt: now,
    });
    return this.channels.create(channel);
  }
}
