import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';

@Schema({ collection: 'in_app_channels', timestamps: true })
export class InAppChannelDocument extends Document {
  @Prop({ type: String, required: true, unique: true, immutable: true })
  in_app_channel_id: string;

  @Prop({ type: String, required: true, immutable: true }) name: string;
  @Prop({ type: String, default: null }) description: string | null;
  @Prop({ type: [String], default: [] }) event_types: string[];
  @Prop({ type: Boolean, default: false }) notifications_enabled: boolean;
  @Prop({ type: [{ user_id: String, visible_from: Date }], default: [] })
  members: Array<{ user_id: string; visible_from: Date }>;
  @Prop({
    type: String,
    enum: Object.values(InAppChannelStatus),
    required: true,
    index: true,
  })
  status: InAppChannelStatus;
  @Prop({ type: String, required: true }) created_by: string;
  @Prop({ type: String, required: true }) updated_by: string;
  @Prop() createdAt: Date;
  @Prop() updatedAt: Date;
}

export const InAppChannelSchema =
  SchemaFactory.createForClass(InAppChannelDocument);
InAppChannelSchema.index({ status: 1, 'members.user_id': 1, updatedAt: -1 });
InAppChannelSchema.index({ status: 1, event_types: 1 });
