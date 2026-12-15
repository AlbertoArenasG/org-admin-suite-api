import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

import { PaginationRequestDto } from '@infra/api/dto/shared';

export class GetUserOptionsRequestDto extends PaginationRequestDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  customer_id?: string;

  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  is_internal_staff?: boolean;

  toDomain() {
    return {
      search: this.search?.trim() || null,
      customerId: this.customer_id?.trim() || null,
      isInternalStaff: this.is_internal_staff ?? null,
      page: this.getPage(),
      perPage: this.getPerPage(),
    };
  }
}
