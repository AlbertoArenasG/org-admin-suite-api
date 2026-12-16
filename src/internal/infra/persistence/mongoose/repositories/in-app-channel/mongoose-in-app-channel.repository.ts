import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  InAppChannel,
  InAppChannelStatus,
} from '@domain/entities/in-app-channel';
import { IInAppChannelRepository } from '@domain/ports/repositories/in-app-channel';
import { InAppChannelDocument } from '@infra/persistence/mongoose/schemas/in-app-channel';

@Injectable()
export class MongooseInAppChannelRepository implements IInAppChannelRepository {
  constructor(
    @InjectModel(InAppChannelDocument.name)
    private readonly model: Model<InAppChannelDocument>,
  ) {}

  private toDomain(doc: InAppChannelDocument): InAppChannel {
    return new InAppChannel({
      id: doc.in_app_channel_id,
      name: doc.name,
      description: doc.description ?? null,
      eventTypes: doc.event_types ?? [],
      notificationsEnabled: doc.notifications_enabled ?? false,
      members: (doc.members ?? []).map((member) => ({
        userId: member.user_id,
        visibleFrom: member.visible_from,
      })),
      status: doc.status,
      createdBy: doc.created_by,
      updatedBy: doc.updated_by,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }

  async create(channel: InAppChannel): Promise<InAppChannel> {
    const doc = await this.model.create({
      in_app_channel_id: channel.id,
      name: channel.name,
      description: channel.description,
      event_types: channel.eventTypes,
      notifications_enabled: channel.notificationsEnabled,
      members: channel.members.map((member) => ({
        user_id: member.userId,
        visible_from: member.visibleFrom,
      })),
      status: channel.status,
      created_by: channel.createdBy,
      updated_by: channel.updatedBy,
      createdAt: channel.createdAt,
      updatedAt: channel.updatedAt,
    });
    return this.toDomain(doc);
  }

  async save(channel: InAppChannel): Promise<InAppChannel> {
    const doc = await this.model
      .findOneAndUpdate(
        {
          in_app_channel_id: channel.id,
          status: { $ne: InAppChannelStatus.DELETED },
        },
        {
          $set: {
            description: channel.description,
            event_types: channel.eventTypes,
            notifications_enabled: channel.notificationsEnabled,
            members: channel.members.map((member) => ({
              user_id: member.userId,
              visible_from: member.visibleFrom,
            })),
            status: channel.status,
            updated_by: channel.updatedBy,
            updatedAt: channel.updatedAt,
          },
        },
        { new: true },
      )
      .exec();
    if (!doc) throw new Error('IN_APP_CHANNEL_NOT_FOUND_DURING_SAVE');
    return this.toDomain(doc);
  }

  async findById(channelId: string): Promise<InAppChannel | null> {
    const doc = await this.model
      .findOne({ in_app_channel_id: channelId })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByIds(channelIds: string[]): Promise<InAppChannel[]> {
    if (channelIds.length === 0) return [];
    const docs = await this.model
      .find({ in_app_channel_id: { $in: channelIds } })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async list(input: {
    status: InAppChannelStatus;
    userId?: string;
    page: number;
    perPage: number;
  }) {
    const filter = {
      status: input.status,
      ...(input.userId ? { 'members.user_id': input.userId } : {}),
    };
    const [docs, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ updatedAt: -1, _id: -1 })
        .skip((input.page - 1) * input.perPage)
        .limit(input.perPage)
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);
    return { items: docs.map((doc) => this.toDomain(doc)), total };
  }

  async findActiveByEventType(eventType: string): Promise<InAppChannel[]> {
    const docs = await this.model
      .find({ status: InAppChannelStatus.ACTIVE, event_types: eventType })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }
}
