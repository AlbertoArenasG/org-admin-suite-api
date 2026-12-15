import {
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PaginationRequestDto } from '@infra/api/dto/shared';

export class CreateInAppChannelRequestDto {
  @IsString() @MinLength(1) @MaxLength(160) name: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string | null;
  @IsArray() @IsString({ each: true }) event_types: string[];
  @IsArray() @IsString({ each: true }) member_user_ids: string[];
}

export class UpdateInAppChannelRequestDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(160) name?: string;
  @IsOptional() @IsString() @MaxLength(1000) description?: string | null;
  @IsOptional() @IsArray() @IsString({ each: true }) event_types?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) member_user_ids?: string[];
}

export class ListInAppItemsRequestDto extends PaginationRequestDto {}
