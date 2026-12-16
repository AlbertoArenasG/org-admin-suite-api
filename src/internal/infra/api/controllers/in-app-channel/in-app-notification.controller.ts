import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser } from '@src/common/decorators';
import { AuthenticatedUserContextDto } from '@application/dto';
import { JwtAuthGuard } from '@infra/api/guards';
import { ApiResponseBuilder } from '@infra/api/responses/api-response.builder';
import { SuccessMessageService } from '@infra/i18n/services/success-message.service';
import { ListInAppItemsRequestDto } from '@infra/api/dto/in-app-channel/in-app-channel.request.dto';
import { InAppChannelPresenter } from '@infra/api/presenters/in-app-channel/in-app-channel.presenter';
import { ListInAppNotificationsQuery } from '@infra/cqrs/queries/in-app-channel/in-app-channel.queries';
import { ReadInAppNotificationCommand } from '@infra/cqrs/commands/in-app-channel/in-app-channel.commands';

@Controller('v1/in-app-notifications')
export class InAppNotificationController {
  constructor(
    private readonly queries: QueryBus,
    private readonly commands: CommandBus,
    private readonly presenter: InAppChannelPresenter,
    private readonly success: SuccessMessageService,
  ) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async list(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Query() query: ListInAppItemsRequestDto,
  ) {
    const result = await this.queries.execute(
      new ListInAppNotificationsQuery({
        userId: actor.userId,
        page: query.getPage(),
        perPage: query.getPerPage(),
      }),
    );
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.success.getMsg('DEFAULT'))
      .withData(
        result.items.map(({ notification, entries }) => ({
          ...this.presenter.notification(notification),
          entries: entries.map(({ entry, channelName }) => ({
            ...this.presenter.entry(entry),
            channel_name: channelName,
          })),
        })),
      )
      .withPagination(result.page, result.perPage, result.total)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Patch(':notificationId/read')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async read(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Param('notificationId') notificationId: string,
  ) {
    const result = await this.commands.execute(
      new ReadInAppNotificationCommand(notificationId, actor),
    );
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.success.getMsg('DEFAULT'))
      .withData(result ? this.presenter.notification(result) : null)
      .withStatus(HttpStatus.OK)
      .build();
  }
}
