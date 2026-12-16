import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model } from 'mongoose';
import { InAppChannelEntry } from '@domain/entities/in-app-channel';
import { IInAppChannelEntryRepository } from '@domain/ports/repositories/in-app-channel';
import { InAppChannelEntryDocument } from '@infra/persistence/mongoose/schemas/in-app-channel';

@Injectable()
export class MongooseInAppChannelEntryRepository
  implements IInAppChannelEntryRepository
{
  constructor(
    @InjectModel(InAppChannelEntryDocument.name)
    private readonly model: Model<InAppChannelEntryDocument>,
  ) {}

  private toDomain(doc: InAppChannelEntryDocument): InAppChannelEntry {
    return new InAppChannelEntry({
      id: doc.in_app_channel_entry_id,
      channelId: doc.channel_id,
      occurrenceId: doc.occurrence_id,
      content: doc.content,
      formattedContent: doc.formatted_content ?? null,
      eventType: doc.event_type ?? null,
      actorUserId: doc.actor_user_id ?? null,
      authorUserId: doc.author_user_id ?? null,
      origin: doc.origin ?? null,
      metadata: doc.metadata ?? null,
      createdAt: doc.createdAt,
    });
  }

  async upsert(entry: InAppChannelEntry): Promise<InAppChannelEntry> {
    const filter = {
      channel_id: entry.channelId,
      occurrence_id: entry.occurrenceId,
    };
    const insert = {
      in_app_channel_entry_id: entry.id,
      ...filter,
      content: entry.content,
      formatted_content: entry.formattedContent,
      event_type: entry.eventType,
      actor_user_id: entry.actorUserId,
      author_user_id: entry.authorUserId,
      origin: entry.origin,
      metadata: entry.metadata,
      createdAt: entry.createdAt,
    };
    try {
      const doc = await this.model
        .findOneAndUpdate(
          filter,
          { $setOnInsert: insert },
          { upsert: true, new: true },
        )
        .exec();
      return this.toDomain(doc!);
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      const existing = await this.model.findOne(filter).exec();
      if (!existing) throw error;
      return this.toDomain(existing);
    }
  }

  async list(input: {
    channelId: string;
    visibleFrom: Date | null;
    page: number;
    perPage: number;
  }) {
    const filter = {
      channel_id: input.channelId,
      ...(input.visibleFrom ? { createdAt: { $gte: input.visibleFrom } } : {}),
    };
    const [docs, total] = await Promise.all([
      this.model
        .find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((input.page - 1) * input.perPage)
        .limit(input.perPage)
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);
    return { items: docs.map((doc) => this.toDomain(doc)), total };
  }

  async findByIds(entryIds: string[]): Promise<InAppChannelEntry[]> {
    if (entryIds.length === 0) return [];
    const docs = await this.model
      .find({ in_app_channel_entry_id: { $in: entryIds } })
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async window(input: {
    channelId: string;
    visibleFrom: Date | null;
    limit: number;
    anchorEntryId?: string;
    olderThan?: string;
    newerThan?: string;
  }) {
    const base: FilterQuery<InAppChannelEntryDocument> = {
      channel_id: input.channelId,
      ...(input.visibleFrom ? { createdAt: { $gte: input.visibleFrom } } : {}),
    };
    const cursorId = input.anchorEntryId ?? input.olderThan ?? input.newerThan;
    const cursor = cursorId
      ? await this.model
          .findOne({ ...base, in_app_channel_entry_id: cursorId })
          .exec()
      : null;
    if (cursorId && !cursor) return null;

    const relative = (direction: 'older' | 'newer') => {
      if (!cursor) return base;
      const operator = direction === 'older' ? '$lt' : '$gt';
      return {
        $and: [
          base,
          {
            $or: [
              { createdAt: { [operator]: cursor.createdAt } },
              { createdAt: cursor.createdAt, _id: { [operator]: cursor._id } },
            ],
          },
        ],
      };
    };
    const fetch = async (direction: 'older' | 'newer') => {
      const docs = await this.model
        .find(relative(direction))
        .sort(
          direction === 'older'
            ? { createdAt: -1, _id: -1 }
            : { createdAt: 1, _id: 1 },
        )
        .limit(input.limit + 1)
        .exec();
      const hasMore = docs.length > input.limit;
      const slice = docs.slice(0, input.limit);
      return { docs: direction === 'older' ? slice.reverse() : slice, hasMore };
    };

    if (input.anchorEntryId) {
      const [older, newer] = await Promise.all([
        fetch('older'),
        fetch('newer'),
      ]);
      return {
        items: [...older.docs, cursor!, ...newer.docs].map((doc) =>
          this.toDomain(doc),
        ),
        targetEntryId: cursorId!,
        hasOlder: older.hasMore,
        hasNewer: newer.hasMore,
      };
    }
    const direction = input.newerThan ? 'newer' : 'older';
    const batch = await fetch(direction);
    return {
      items: batch.docs.map((doc) => this.toDomain(doc)),
      targetEntryId: null,
      hasOlder: direction === 'older' ? batch.hasMore : true,
      hasNewer: direction === 'newer' ? batch.hasMore : Boolean(cursor),
    };
  }
}
