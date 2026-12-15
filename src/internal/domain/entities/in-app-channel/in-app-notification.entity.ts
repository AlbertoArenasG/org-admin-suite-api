import { genId } from '@src/common/utils';
import { Entity } from '@src/internal/core/entities/entity';

export interface InAppNotificationProps {
  id?: string;
  userId: string;
  occurrenceId: string;
  entryIds: string[];
  readAt: Date | null;
  createdAt: Date;
}

export class InAppNotification extends Entity<InAppNotificationProps> {
  constructor(props: InAppNotificationProps) {
    super({ ...props, id: props.id ?? genId() });
  }
  get id() {
    return this.props.id!;
  }
  get userId() {
    return this.props.userId;
  }
  get occurrenceId() {
    return this.props.occurrenceId;
  }
  get entryIds() {
    return [...this.props.entryIds];
  }
  get readAt() {
    return this.props.readAt;
  }
  get createdAt() {
    return this.props.createdAt;
  }
}
