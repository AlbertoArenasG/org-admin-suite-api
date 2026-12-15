import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({
  collection: 'in_app_notifications',
  timestamps: { createdAt: true, updatedAt: false },
})
export class InAppNotificationDocument extends Document {
  @Prop({ type: String, required: true, unique: true, immutable: true })
  in_app_notification_id: string;
  @Prop({ type: String, required: true, index: true }) user_id: string;
  @Prop({ type: String, required: true }) occurrence_id: string;
  @Prop({ type: [String], default: [] }) entry_ids: string[];
  @Prop({ type: Date, default: null }) read_at: Date | null;
  @Prop() createdAt: Date;
}
export const InAppNotificationSchema = SchemaFactory.createForClass(
  InAppNotificationDocument,
);
InAppNotificationSchema.index(
  { user_id: 1, occurrence_id: 1 },
  { unique: true },
);
InAppNotificationSchema.index({ user_id: 1, read_at: 1, createdAt: -1 });
