import { genId } from '@src/common/utils';
import { Entity } from '@src/internal/core/entities/entity';

export enum InAppChannelStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  DELETED = 'DELETED',
}

export interface InAppChannelMember {
  userId: string;
  visibleFrom: Date;
}

export interface InAppChannelProps {
  id?: string;
  name: string;
  description: string | null;
  eventTypes: string[];
  notificationsEnabled: boolean;
  members: InAppChannelMember[];
  status: InAppChannelStatus;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export class InAppChannel extends Entity<InAppChannelProps> {
  constructor(props: InAppChannelProps) {
    super({ ...props, id: props.id ?? genId() });
  }

  get id() {
    return this.props.id!;
  }
  get name() {
    return this.props.name;
  }
  get description() {
    return this.props.description;
  }
  get eventTypes() {
    return [...this.props.eventTypes];
  }
  get notificationsEnabled() {
    return this.props.notificationsEnabled;
  }
  get members() {
    return this.props.members.map((item) => ({ ...item }));
  }
  get status() {
    return this.props.status;
  }
  get createdBy() {
    return this.props.createdBy;
  }
  get updatedBy() {
    return this.props.updatedBy;
  }
  get createdAt() {
    return this.props.createdAt;
  }
  get updatedAt() {
    return this.props.updatedAt;
  }
  member(userId: string) {
    return this.props.members.find((item) => item.userId === userId) ?? null;
  }

  update(
    input: {
      name?: string;
      description?: string | null;
      eventTypes?: string[];
      notificationsEnabled?: boolean;
      memberUserIds?: string[];
    },
    actorUserId: string,
    now: Date,
  ) {
    if (input.name !== undefined) this.props.name = input.name;
    if (input.description !== undefined)
      this.props.description = input.description;
    if (input.eventTypes !== undefined)
      this.props.eventTypes = [...input.eventTypes];
    if (input.notificationsEnabled !== undefined)
      this.props.notificationsEnabled = input.notificationsEnabled;
    if (input.memberUserIds !== undefined) {
      this.props.members = input.memberUserIds.map((userId) => ({
        userId,
        visibleFrom: this.member(userId)?.visibleFrom ?? now,
      }));
    }
    this.props.updatedBy = actorUserId;
    this.props.updatedAt = now;
  }

  changeStatus(status: InAppChannelStatus, actorUserId: string, now: Date) {
    this.props.status = status;
    this.props.updatedBy = actorUserId;
    this.props.updatedAt = now;
  }
}
