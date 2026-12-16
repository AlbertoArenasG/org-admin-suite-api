import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, PipelineStage } from 'mongoose';
import { IInAppChannelReadRepository } from '@domain/ports/repositories/in-app-channel';
import {
  InAppChannelDocument,
  InAppChannelReadDocument,
} from '@infra/persistence/mongoose/schemas/in-app-channel';

@Injectable()
export class MongooseInAppChannelReadRepository
  implements IInAppChannelReadRepository
{
  constructor(
    @InjectModel(InAppChannelReadDocument.name)
    private readonly reads: Model<InAppChannelReadDocument>,
    @InjectModel(InAppChannelDocument.name)
    private readonly channels: Model<InAppChannelDocument>,
  ) {}

  async findReadAt(userId: string, channelId: string): Promise<Date | null> {
    const doc = await this.reads
      .findOne({ user_id: userId, channel_id: channelId })
      .select('read_at')
      .lean()
      .exec();
    return doc?.read_at ?? null;
  }

  async readThrough(
    userId: string,
    channelId: string,
    readAt: Date,
  ): Promise<Date> {
    const filter = { user_id: userId, channel_id: channelId };
    let doc;
    try {
      doc = await this.reads
        .findOneAndUpdate(
          filter,
          { $max: { read_at: readAt } },
          { upsert: true, new: true },
        )
        .exec();
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      doc = await this.reads
        .findOneAndUpdate(filter, { $max: { read_at: readAt } }, { new: true })
        .exec();
      if (!doc) throw error;
    }
    return doc!.read_at;
  }

  async unreadCounts(
    userId: string,
  ): Promise<Array<{ channelId: string; count: number }>> {
    const pipeline: PipelineStage[] = [
      { $match: { status: 'ACTIVE', 'members.user_id': userId } },
      {
        $project: {
          channel_id: '$in_app_channel_id',
          member: {
            $arrayElemAt: [
              {
                $filter: {
                  input: '$members',
                  as: 'member',
                  cond: { $eq: ['$$member.user_id', userId] },
                },
              },
              0,
            ],
          },
        },
      },
      {
        $lookup: {
          from: 'in_app_channel_reads',
          let: { channelId: '$channel_id' },
          pipeline: [
            {
              $match: {
                user_id: userId,
                $expr: { $eq: ['$channel_id', '$$channelId'] },
              },
            },
            { $project: { read_at: 1 } },
          ],
          as: 'read',
        },
      },
      {
        $set: {
          read_at: { $arrayElemAt: ['$read.read_at', 0] },
        },
      },
      {
        $lookup: {
          from: 'in_app_channel_entries',
          let: {
            channelId: '$channel_id',
            visibleFrom: '$member.visible_from',
            readAt: '$read_at',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$channel_id', '$$channelId'] },
                    { $gte: ['$createdAt', '$$visibleFrom'] },
                    {
                      $or: [
                        { $eq: [{ $ifNull: ['$$readAt', null] }, null] },
                        { $gt: ['$createdAt', '$$readAt'] },
                      ],
                    },
                  ],
                },
              },
            },
            { $count: 'count' },
          ],
          as: 'pending',
        },
      },
      {
        $project: {
          channel_id: 1,
          count: { $ifNull: [{ $arrayElemAt: ['$pending.count', 0] }, 0] },
        },
      },
      { $match: { count: { $gt: 0 } } },
    ];
    const rows = await this.channels
      .aggregate<{ channel_id: string; count: number }>(pipeline)
      .exec();
    return rows.map((row) => ({ channelId: row.channel_id, count: row.count }));
  }
}
