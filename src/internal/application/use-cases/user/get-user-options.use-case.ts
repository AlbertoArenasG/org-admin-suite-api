import { Inject, Injectable } from '@nestjs/common';
import { UserLookupDto } from '@application/dto';
import { UserResultMapper } from '@application/mappers';
import { CustomerContextValidationService } from '@application/services';
import { SystemRole } from '@domain/entities';
import {
  IUserReadRepository,
  IUserReadRepositoryToken,
} from '@domain/ports/repositories';

@Injectable()
export class GetUserOptionsUseCase {
  constructor(
    @Inject(IUserReadRepositoryToken)
    private readonly users: IUserReadRepository,
    private readonly customerContext: CustomerContextValidationService,
  ) {}

  async execute(input: {
    search: string | null;
    customerId: string | null;
    isInternalStaff: boolean | null;
    page: number;
    perPage: number;
    actorSystemRole: SystemRole;
  }): Promise<{
    items: UserLookupDto[];
    total: number;
    page: number;
    perPage: number;
  }> {
    if (input.customerId)
      await this.customerContext.ensureReadable(input.customerId);
    const result = await this.users.findActiveOptions(input);
    return {
      items: result.data.map(UserResultMapper.toUserLookupDto),
      total: result.total,
      page: input.page,
      perPage: input.perPage,
    };
  }
}
