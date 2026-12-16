import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { AuthenticatedUserContextDto } from '@application/dto';
import { ListInAppChannelsUseCase } from '@application/use-cases/in-app-channel/list-in-app-channels.use-case';
import { ListInAppEntriesUseCase } from '@application/use-cases/in-app-channel/list-in-app-entries.use-case';
import { ListInAppEntryWindowUseCase } from '@application/use-cases/in-app-channel/list-in-app-entry-window.use-case';
import { ListInAppNotificationsUseCase } from '@application/use-cases/in-app-channel/list-in-app-notifications.use-case';
import { GetInAppUnreadCountsUseCase } from '@application/use-cases/in-app-channel/get-in-app-unread-counts.use-case';
import { BaseQueryHandler } from '@infra/cqrs/base-query.handler';

export class ListInAppChannelsQuery {
  constructor(
    public readonly input: Parameters<ListInAppChannelsUseCase['execute']>[0],
  ) {}
}
@QueryHandler(ListInAppChannelsQuery)
export class ListInAppChannelsHandler
  extends BaseQueryHandler<
    ListInAppChannelsQuery,
    Awaited<ReturnType<ListInAppChannelsUseCase['execute']>>
  >
  implements IQueryHandler<ListInAppChannelsQuery>
{
  constructor(private readonly useCase: ListInAppChannelsUseCase) {
    super();
  }
  execute(query: ListInAppChannelsQuery) {
    return this.run(query, () => this.useCase.execute(query.input));
  }
}

export class ListInAppEntriesQuery {
  constructor(
    public readonly input: Parameters<ListInAppEntriesUseCase['execute']>[0],
  ) {}
}
@QueryHandler(ListInAppEntriesQuery)
export class ListInAppEntriesHandler
  extends BaseQueryHandler<
    ListInAppEntriesQuery,
    Awaited<ReturnType<ListInAppEntriesUseCase['execute']>>
  >
  implements IQueryHandler<ListInAppEntriesQuery>
{
  constructor(private readonly useCase: ListInAppEntriesUseCase) {
    super();
  }
  execute(query: ListInAppEntriesQuery) {
    return this.run(query, () => this.useCase.execute(query.input));
  }
}

export class ListInAppNotificationsQuery {
  constructor(
    public readonly input: Parameters<
      ListInAppNotificationsUseCase['execute']
    >[0],
  ) {}
}

export class ListInAppEntryWindowQuery {
  constructor(
    public readonly input: Parameters<
      ListInAppEntryWindowUseCase['execute']
    >[0],
  ) {}
}
@QueryHandler(ListInAppEntryWindowQuery)
export class ListInAppEntryWindowHandler
  extends BaseQueryHandler<
    ListInAppEntryWindowQuery,
    Awaited<ReturnType<ListInAppEntryWindowUseCase['execute']>>
  >
  implements IQueryHandler<ListInAppEntryWindowQuery>
{
  constructor(private readonly useCase: ListInAppEntryWindowUseCase) {
    super();
  }
  execute(query: ListInAppEntryWindowQuery) {
    return this.run(query, () => this.useCase.execute(query.input));
  }
}
@QueryHandler(ListInAppNotificationsQuery)
export class ListInAppNotificationsHandler
  extends BaseQueryHandler<
    ListInAppNotificationsQuery,
    Awaited<ReturnType<ListInAppNotificationsUseCase['execute']>>
  >
  implements IQueryHandler<ListInAppNotificationsQuery>
{
  constructor(private readonly useCase: ListInAppNotificationsUseCase) {
    super();
  }
  execute(query: ListInAppNotificationsQuery) {
    return this.run(query, () => this.useCase.execute(query.input));
  }
}

export class GetInAppUnreadCountsQuery {
  constructor(public readonly actor: AuthenticatedUserContextDto) {}
}
@QueryHandler(GetInAppUnreadCountsQuery)
export class GetInAppUnreadCountsHandler
  extends BaseQueryHandler<
    GetInAppUnreadCountsQuery,
    Awaited<ReturnType<GetInAppUnreadCountsUseCase['execute']>>
  >
  implements IQueryHandler<GetInAppUnreadCountsQuery>
{
  constructor(private readonly useCase: GetInAppUnreadCountsUseCase) {
    super();
  }
  execute(query: GetInAppUnreadCountsQuery) {
    return this.run(query, () => this.useCase.execute(query.actor.userId));
  }
}
