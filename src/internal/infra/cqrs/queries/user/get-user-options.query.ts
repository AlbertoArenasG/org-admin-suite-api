import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetUserOptionsUseCase } from '@application/use-cases';
import { SystemRole } from '@domain/entities';
import { BaseQueryHandler } from '@infra/cqrs/base-query.handler';

export class GetUserOptionsQuery {
  private constructor(
    public readonly input: {
      search: string | null;
      customerId: string | null;
      isInternalStaff: boolean | null;
      page: number;
      perPage: number;
      actorSystemRole: SystemRole;
    },
  ) {}

  static create(input: GetUserOptionsQuery['input']) {
    return new GetUserOptionsQuery(input);
  }
}

@QueryHandler(GetUserOptionsQuery)
export class GetUserOptionsHandler
  extends BaseQueryHandler<
    GetUserOptionsQuery,
    Awaited<ReturnType<GetUserOptionsUseCase['execute']>>
  >
  implements IQueryHandler<GetUserOptionsQuery>
{
  constructor(private readonly useCase: GetUserOptionsUseCase) {
    super();
  }
  async execute(query: GetUserOptionsQuery) {
    return this.run(query, () => this.useCase.execute(query.input));
  }
}
