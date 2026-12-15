import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { RequireAuxiliaryCapability } from '@src/common/decorators';
import { AuxiliaryCapabilitiesGuard, JwtAuthGuard } from '@infra/api/guards';
import { GetInAppEventTypeOptionsQuery } from '@infra/cqrs/queries/in-app-channel/get-in-app-event-type-options.query';
import { ApiResponseBuilder } from '@infra/api/responses/api-response.builder';
import { SuccessMessageService } from '@infra/i18n/services/success-message.service';

@Controller('v1/in-app-event-types')
export class InAppEventTypeController {
  constructor(
    private readonly queryBus: QueryBus,
    private readonly successMsg: SuccessMessageService,
  ) {}

  @Get('options')
  @UseGuards(JwtAuthGuard, AuxiliaryCapabilitiesGuard)
  @RequireAuxiliaryCapability('in_app_event_types', 'read_options')
  @HttpCode(HttpStatus.OK)
  async options() {
    const result = await this.queryBus.execute(
      GetInAppEventTypeOptionsQuery.create(),
    );
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsg.getMsg('DEFAULT'))
      .withData(
        result.map((item: { code: string; nameKey: string }) => ({
          code: item.code,
          name_key: item.nameKey,
        })),
      )
      .withStatus(HttpStatus.OK)
      .build();
  }
}
