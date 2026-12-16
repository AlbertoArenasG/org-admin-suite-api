import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'in_app_channel_reads' })
export class InAppChannelReadDocument extends Document {
  @Prop({ type: String, required: true }) channel_id: string;
  @Prop({ type: String, required: true }) user_id: string;
  @Prop({ type: Date, required: true }) read_at: Date;
}

export const InAppChannelReadSchema = SchemaFactory.createForClass(
  InAppChannelReadDocument,
);
InAppChannelReadSchema.index({ channel_id: 1, user_id: 1 }, { unique: true });
