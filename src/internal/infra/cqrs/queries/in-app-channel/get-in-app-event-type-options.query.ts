import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetInAppEventTypeOptionsUseCase } from '@application/use-cases/in-app-channel/get-in-app-event-type-options.use-case';
import { BaseQueryHandler } from '@infra/cqrs/base-query.handler';

export class GetInAppEventTypeOptionsQuery {
  static create() {
    return new GetInAppEventTypeOptionsQuery();
  }
}

@QueryHandler(GetInAppEventTypeOptionsQuery)
export class GetInAppEventTypeOptionsHandler
  extends BaseQueryHandler<
    GetInAppEventTypeOptionsQuery,
    ReturnType<GetInAppEventTypeOptionsUseCase['execute']>
  >
  implements IQueryHandler<GetInAppEventTypeOptionsQuery>
{
  constructor(private readonly useCase: GetInAppEventTypeOptionsUseCase) {
    super();
  }
  async execute(query: GetInAppEventTypeOptionsQuery) {
    return this.run(query, () => Promise.resolve(this.useCase.execute()));
  }
}
