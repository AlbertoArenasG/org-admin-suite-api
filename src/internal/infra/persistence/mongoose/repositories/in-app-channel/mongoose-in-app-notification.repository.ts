import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage } from 'mongoose';
import { genId } from '@src/common/utils';
import { InAppNotification } from '@domain/entities/in-app-channel';
import { IInAppNotificationRepository } from '@domain/ports/repositories/in-app-channel';
import { InAppNotificationDocument } from '@infra/persistence/mongoose/schemas/in-app-channel';

@Injectable()
export class MongooseInAppNotificationRepository
  implements IInAppNotificationRepository
{
  constructor(
    @InjectModel(InAppNotificationDocument.name)
    private readonly model: Model<InAppNotificationDocument>,
  ) {}

  private toDomain(doc: {
    in_app_notification_id: string;
    user_id: string;
    occurrence_id: string;
    entry_ids: string[];
    read_at: Date | null;
    createdAt: Date;
  }): InAppNotification {
    return new InAppNotification({
      id: doc.in_app_notification_id,
      userId: doc.user_id,
      occurrenceId: doc.occurrence_id,
      entryIds: doc.entry_ids,
      readAt: doc.read_at ?? null,
      createdAt: doc.createdAt,
    });
  }

  async upsertEntry(
    userId: string,
    occurrenceId: string,
    entryId: string,
    createdAt: Date,
  ): Promise<InAppNotification> {
    const filter = { user_id: userId, occurrence_id: occurrenceId };
    const update = {
      $setOnInsert: {
        in_app_notification_id: genId(),
        ...filter,
        read_at: null,
        createdAt,
      },
      $addToSet: { entry_ids: entryId },
    };
    try {
      const doc = await this.model
        .findOneAndUpdate(filter, update, { upsert: true, new: true })
        .exec();
      return this.toDomain(doc!);
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      const doc = await this.model
        .findOneAndUpdate(
          filter,
          { $addToSet: { entry_ids: entryId } },
          { new: true },
        )
        .exec();
      if (!doc) throw error;
      return this.toDomain(doc);
    }
  }

  async findById(notificationId: string): Promise<InAppNotification | null> {
    const doc = await this.model
      .findOne({ in_app_notification_id: notificationId })
      .exec();
    return doc ? this.toDomain(doc) : null;
  }

  private visibilityPipeline(userId: string): PipelineStage[] {
    return [
      { $match: { user_id: userId } },
      {
        $lookup: {
          from: 'in_app_channel_entries',
          localField: 'entry_ids',
          foreignField: 'in_app_channel_entry_id',
          as: 'entries',
        },
      },
      { $unwind: '$entries' },
      {
        $lookup: {
          from: 'in_app_channels',
          localField: 'entries.channel_id',
          foreignField: 'in_app_channel_id',
          as: 'channel',
        },
      },
      { $unwind: '$channel' },
      {
        $match: {
          'channel.status': 'ACTIVE',
          'channel.members.user_id': userId,
          $expr: {
            $gte: [
              '$entries.createdAt',
              {
                $let: {
                  vars: {
                    member: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: '$channel.members',
                            as: 'item',
                            cond: { $eq: ['$$item.user_id', userId] },
                          },
                        },
                        0,
                      ],
                    },
                  },
                  in: '$$member.visible_from',
                },
              },
            ],
          },
        },
      },
    ];
  }

  async listVisible(
    userId: string,
    page: number,
    perPage: number,
  ): Promise<{ items: InAppNotification[]; total: number }> {
    const pipeline: PipelineStage[] = [
      ...this.visibilityPipeline(userId),
      {
        $group: {
          _id: '$in_app_notification_id',
          user_id: { $first: '$user_id' },
          occurrence_id: { $first: '$occurrence_id' },
          read_at: { $first: '$read_at' },
          createdAt: { $first: '$createdAt' },
          entry_ids: { $addToSet: '$entries.in_app_channel_entry_id' },
        },
      },
      { $sort: { createdAt: -1, _id: -1 } },
      {
        $facet: {
          items: [{ $skip: (page - 1) * perPage }, { $limit: perPage }],
          total: [{ $count: 'count' }],
        },
      },
    ];
    const [result] = await this.model
      .aggregate<{
        items: Array<{
          _id: string;
          user_id: string;
          occurrence_id: string;
          entry_ids: string[];
          read_at: Date | null;
          createdAt: Date;
        }>;
        total: Array<{ count: number }>;
      }>(pipeline)
      .exec();
    return {
      items: (result?.items ?? []).map((item) =>
        this.toDomain({ ...item, in_app_notification_id: item._id }),
      ),
      total: result?.total[0]?.count ?? 0,
    };
  }

  async markRead(
    notificationId: string,
    userId: string,
    readAt: Date,
  ): Promise<InAppNotification | null> {
    const doc = await this.model
      .findOneAndUpdate(
        {
          in_app_notification_id: notificationId,
          user_id: userId,
          read_at: null,
        },
        { $set: { read_at: readAt } },
        { new: true },
      )
      .exec();
    if (doc) return this.toDomain(doc);
    return this.findById(notificationId);
  }

  async markReadForChannel(
    userId: string,
    channelId: string,
    visibleFrom: Date,
    readThroughAt: Date,
  ): Promise<void> {
    const pipeline: PipelineStage[] = [
      { $match: { user_id: userId, read_at: null } },
      {
        $lookup: {
          from: 'in_app_channel_entries',
          localField: 'occurrence_id',
          foreignField: 'occurrence_id',
          as: 'entries',
        },
      },
      {
        $match: {
          entries: {
            $elemMatch: {
              channel_id: channelId,
              createdAt: { $gte: visibleFrom, $lte: readThroughAt },
            },
          },
        },
      },
      { $project: { in_app_notification_id: 1 } },
    ];
    const rows = await this.model
      .aggregate<{ in_app_notification_id: string }>(pipeline)
      .exec();
    for (let offset = 0; offset < rows.length; offset += 500) {
      const ids = rows
        .slice(offset, offset + 500)
        .map((row) => row.in_app_notification_id);
      await this.model
        .updateMany(
          {
            user_id: userId,
            read_at: null,
            in_app_notification_id: { $in: ids },
          },
          { $set: { read_at: readThroughAt } },
        )
        .exec();
    }
  }
}
