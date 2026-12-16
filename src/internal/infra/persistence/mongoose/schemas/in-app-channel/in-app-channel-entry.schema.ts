import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongoSchema } from 'mongoose';

@Schema({ _id: false })
export class InAppChannelEntryOriginDocument {
  @Prop({ type: String, required: true }) type: string;
  @Prop({ type: String, required: true }) id: string;
}

@Schema({
  collection: 'in_app_channel_entries',
  timestamps: { createdAt: true, updatedAt: false },
})
export class InAppChannelEntryDocument extends Document {
  @Prop({ type: String, required: true, unique: true, immutable: true })
  in_app_channel_entry_id: string;
  @Prop({ type: String, required: true, index: true }) channel_id: string;
  @Prop({ type: String, required: true }) occurrence_id: string;
  @Prop({ type: String, required: true }) content: string;
  @Prop({ type: String, default: null }) formatted_content: string | null;
  @Prop({ type: String, default: null }) event_type: string | null;
  @Prop({ type: String, default: null }) actor_user_id: string | null;
  @Prop({ type: String, default: null }) author_user_id: string | null;
  @Prop({ type: InAppChannelEntryOriginDocument, default: null })
  origin: InAppChannelEntryOriginDocument | null;
  @Prop({ type: MongoSchema.Types.Mixed, default: null }) metadata: Record<
    string,
    unknown
  > | null;
  @Prop() createdAt: Date;
}
export const InAppChannelEntrySchema = SchemaFactory.createForClass(
  InAppChannelEntryDocument,
);
InAppChannelEntrySchema.index(
  { channel_id: 1, occurrence_id: 1 },
  { unique: true },
);
InAppChannelEntrySchema.index({ channel_id: 1, createdAt: -1, _id: -1 });
InAppChannelEntrySchema.index({ occurrence_id: 1 });
