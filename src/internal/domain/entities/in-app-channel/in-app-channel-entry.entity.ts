import { genId } from '@src/common/utils';
import { Entity } from '@src/internal/core/entities/entity';

export interface InAppChannelEntryProps {
  id?: string;
  channelId: string;
  occurrenceId: string;
  content: string;
  formattedContent: string | null;
  eventType: string | null;
  actorUserId: string | null;
  authorUserId: string | null;
  origin: { type: string; id: string } | null;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

export class InAppChannelEntry extends Entity<InAppChannelEntryProps> {
  constructor(props: InAppChannelEntryProps) {
    super({ ...props, id: props.id ?? genId() });
  }
  get id() {
    return this.props.id!;
  }
  get channelId() {
    return this.props.channelId;
  }
  get occurrenceId() {
    return this.props.occurrenceId;
  }
  get content() {
    return this.props.content;
  }
  get formattedContent() {
    return this.props.formattedContent;
  }
  get eventType() {
    return this.props.eventType;
  }
  get actorUserId() {
    return this.props.actorUserId;
  }
  get authorUserId() {
    return this.props.authorUserId;
  }
  get origin() {
    return this.props.origin;
  }
  get metadata() {
    return this.props.metadata;
  }
  get createdAt() {
    return this.props.createdAt;
  }
}
