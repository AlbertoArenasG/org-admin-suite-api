import { BadRequestException } from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsOptional,
  IsBoolean,
  IsString,
  IsEmpty,
  NotEquals,
  MaxLength,
  MinLength,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { PaginationRequestDto } from '@infra/api/dto/shared';

export class CreateInAppChannelRequestDto {
  @IsString() @MinLength(1) @MaxLength(160) name: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string | null;
  @IsArray() @IsString({ each: true }) event_types: string[];
  @IsArray() @IsString({ each: true }) member_user_ids: string[];
  @IsOptional() @IsBoolean() notifications_enabled?: boolean;
}

export class UpdateInAppChannelRequestDto {
  @NotEquals(null)
  @IsEmpty()
  name?: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) event_types?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) member_user_ids?: string[];
  @IsOptional() @IsBoolean() notifications_enabled?: boolean;
}

export class ListInAppItemsRequestDto extends PaginationRequestDto {}

export class ListInAppEntryWindowRequestDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number;
  @IsOptional() @IsString() @MinLength(1) anchor_entry_id?: string;
  @IsOptional() @IsString() @MinLength(1) older_than?: string;
  @IsOptional() @IsString() @MinLength(1) newer_than?: string;

  getCursor() {
    const count = [
      this.anchor_entry_id,
      this.older_than,
      this.newer_than,
    ].filter((item) => item !== undefined).length;
    if (count > 1) {
      throw new BadRequestException('Only one entry cursor is allowed');
    }
    return {
      limit: this.limit ?? 20,
      anchorEntryId: this.anchor_entry_id,
      olderThan: this.older_than,
      newerThan: this.newer_than,
    };
  }
}
