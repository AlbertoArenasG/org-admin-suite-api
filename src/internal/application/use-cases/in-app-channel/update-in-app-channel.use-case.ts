import { Inject, Injectable } from '@nestjs/common';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';
import {
  EntityNotFoundException,
  EntityNotFoundExceptionCode,
} from '@domain/exceptions';
import {
  IInAppChannelRepository,
  IInAppChannelRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';
import { InAppChannelInputService } from './in-app-channel-input.service';

@Injectable()
export class UpdateInAppChannelUseCase {
  constructor(
    @Inject(IInAppChannelRepositoryToken)
    private readonly channels: IInAppChannelRepository,
    private readonly inputRules: InAppChannelInputService,
  ) {}

  async execute(input: {
    channelId: string;
    name?: string;
    description?: string | null;
    eventTypes?: string[];
    notificationsEnabled?: boolean;
    memberUserIds?: string[];
    actorUserId: string;
  }) {
    const channel = await this.channels.findById(input.channelId);
    if (!channel || channel.status === InAppChannelStatus.DELETED) {
      throw EntityNotFoundException.create(
        EntityNotFoundExceptionCode.IN_APP_CHANNEL,
        { channelId: input.channelId },
      );
    }
    if (input.eventTypes) this.inputRules.validateEventTypes(input.eventTypes);
    if (input.memberUserIds)
      await this.inputRules.validateMembers(input.memberUserIds);
    channel.update(
      {
        ...input,
        ...(input.name === undefined
          ? {}
          : { name: this.inputRules.validateName(input.name) }),
      },
      input.actorUserId,
      new Date(),
    );
    return this.channels.save(channel);
  }
}
