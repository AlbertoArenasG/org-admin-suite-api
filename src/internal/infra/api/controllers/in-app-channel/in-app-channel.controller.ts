import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CurrentUser, RequirePermission } from '@src/common/decorators';
import { AuthenticatedUserContextDto } from '@application/dto';
import { InAppChannelStatus } from '@domain/entities/in-app-channel';
import { JwtAuthGuard, PermissionsGuard } from '@infra/api/guards';
import { InAppChannelAccessGuard } from '@infra/api/guards/in-app-channel-access.guard';
import { ApiResponseBuilder } from '@infra/api/responses/api-response.builder';
import { SuccessMessageService } from '@infra/i18n/services/success-message.service';
import {
  CreateInAppChannelRequestDto,
  UpdateInAppChannelRequestDto,
  ListInAppItemsRequestDto,
  ListInAppEntryWindowRequestDto,
} from '@infra/api/dto/in-app-channel/in-app-channel.request.dto';
import { InAppChannelPresenter } from '@infra/api/presenters/in-app-channel/in-app-channel.presenter';
import {
  CreateInAppChannelCommand,
  UpdateInAppChannelCommand,
  ChangeInAppChannelStatusCommand,
  ReadInAppChannelCommand,
} from '@infra/cqrs/commands/in-app-channel/in-app-channel.commands';
import {
  ListInAppChannelsQuery,
  ListInAppEntriesQuery,
  ListInAppEntryWindowQuery,
  GetInAppUnreadCountsQuery,
} from '@infra/cqrs/queries/in-app-channel/in-app-channel.queries';

@Controller('v1/in-app-channels')
export class InAppChannelController {
  constructor(
    private readonly commands: CommandBus,
    private readonly queries: QueryBus,
    private readonly presenter: InAppChannelPresenter,
    private readonly success: SuccessMessageService,
  ) {}
  private response(data: unknown, status = HttpStatus.OK) {
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.success.getMsg('DEFAULT'))
      .withData(data)
      .withStatus(status)
      .build();
  }
  private paged(data: unknown, page: number, perPage: number, total: number) {
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.success.getMsg('DEFAULT'))
      .withData(data)
      .withPagination(page, perPage, total)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('in_app_channels', 'CREATE')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Body() body: CreateInAppChannelRequestDto,
  ) {
    const item = await this.commands.execute(
      new CreateInAppChannelCommand({
        name: body.name,
        description: body.description ?? null,
        eventTypes: body.event_types,
        notificationsEnabled: body.notifications_enabled,
        memberUserIds: body.member_user_ids,
        actorUserId: actor.userId,
      }),
    );
    return this.response(this.presenter.channel(item), HttpStatus.CREATED);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async list(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Query() query: ListInAppItemsRequestDto,
  ) {
    const result = await this.queries.execute(
      new ListInAppChannelsQuery({
        mode: 'member',
        userId: actor.userId,
        page: query.getPage(),
        perPage: query.getPerPage(),
      }),
    );
    return this.paged(
      result.items.map((item) => this.presenter.channel(item)),
      result.page,
      result.perPage,
      result.total,
    );
  }

  @Get('all')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('in_app_channels', 'VIEW_ALL')
  @HttpCode(HttpStatus.OK)
  async all(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Query() query: ListInAppItemsRequestDto,
  ) {
    const result = await this.queries.execute(
      new ListInAppChannelsQuery({
        mode: 'all',
        userId: actor.userId,
        page: query.getPage(),
        perPage: query.getPerPage(),
      }),
    );
    return this.paged(
      result.items.map((item) => this.presenter.channel(item)),
      result.page,
      result.perPage,
      result.total,
    );
  }

  @Get('archived')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('in_app_channels', 'VIEW_ARCHIVED')
  @HttpCode(HttpStatus.OK)
  async archived(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Query() query: ListInAppItemsRequestDto,
  ) {
    const result = await this.queries.execute(
      new ListInAppChannelsQuery({
        mode: 'archived',
        userId: actor.userId,
        page: query.getPage(),
        perPage: query.getPerPage(),
      }),
    );
    return this.paged(
      result.items.map((item) => this.presenter.channel(item)),
      result.page,
      result.perPage,
      result.total,
    );
  }

  @Get('unread-counts')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async unread(@CurrentUser() actor: AuthenticatedUserContextDto) {
    const counts: Array<{ channelId: string; count: number }> =
      await this.queries.execute(new GetInAppUnreadCountsQuery(actor));
    return this.response(
      counts.map(({ channelId, count }) => ({ channel_id: channelId, count })),
    );
  }

  @Get(':channelId/entries')
  @UseGuards(JwtAuthGuard, InAppChannelAccessGuard)
  @HttpCode(HttpStatus.OK)
  async entries(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Param('channelId') channelId: string,
    @Query() query: ListInAppItemsRequestDto,
  ) {
    const result = await this.queries.execute(
      new ListInAppEntriesQuery({
        channelId,
        actor,
        page: query.getPage(),
        perPage: query.getPerPage(),
      }),
    );
    return this.paged(
      result.items.map(({ entry, readAt }) => ({
        ...this.presenter.entry(entry),
        read_at: readAt,
      })),
      result.page,
      result.perPage,
      result.total,
    );
  }

  @Get(':channelId/entries/window')
  @UseGuards(JwtAuthGuard, InAppChannelAccessGuard)
  @HttpCode(HttpStatus.OK)
  async entryWindow(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Param('channelId') channelId: string,
    @Query() query: ListInAppEntryWindowRequestDto,
  ) {
    const result = await this.queries.execute(
      new ListInAppEntryWindowQuery({
        channelId,
        actor,
        ...query.getCursor(),
      }),
    );
    return this.response({
      entries: result.entries.map(({ entry, readAt }) => ({
        ...this.presenter.entry(entry),
        read_at: readAt,
      })),
      target_entry_id: result.targetEntryId,
      older_cursor: result.olderCursor,
      newer_cursor: result.newerCursor,
      has_older: result.hasOlder,
      has_newer: result.hasNewer,
    });
  }

  @Patch(':channelId/read')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async readChannel(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Param('channelId') channelId: string,
  ) {
    const result = await this.commands.execute(
      new ReadInAppChannelCommand(channelId, actor),
    );
    return this.response({
      channel_id: result.channelId,
      read_at: result.readAt,
    });
  }

  @Patch(':channelId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('in_app_channels', 'UPDATE')
  @HttpCode(HttpStatus.OK)
  async update(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Param('channelId') channelId: string,
    @Body() body: UpdateInAppChannelRequestDto,
  ) {
    const item = await this.commands.execute(
      new UpdateInAppChannelCommand({
        channelId,
        description: body.description,
        eventTypes: body.event_types,
        notificationsEnabled: body.notifications_enabled,
        memberUserIds: body.member_user_ids,
        actorUserId: actor.userId,
      }),
    );
    return this.response(this.presenter.channel(item));
  }

  @Post(':channelId/archive')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('in_app_channels', 'ARCHIVE')
  @HttpCode(HttpStatus.OK)
  async archive(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Param('channelId') channelId: string,
  ) {
    const item = await this.commands.execute(
      new ChangeInAppChannelStatusCommand(
        channelId,
        InAppChannelStatus.ARCHIVED,
        actor.userId,
      ),
    );
    return this.response(this.presenter.channel(item));
  }

  @Post(':channelId/reactivate')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('in_app_channels', 'ARCHIVE')
  @HttpCode(HttpStatus.OK)
  async reactivate(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Param('channelId') channelId: string,
  ) {
    const item = await this.commands.execute(
      new ChangeInAppChannelStatusCommand(
        channelId,
        InAppChannelStatus.ACTIVE,
        actor.userId,
      ),
    );
    return this.response(this.presenter.channel(item));
  }

  @Delete(':channelId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('in_app_channels', 'DELETE')
  @HttpCode(HttpStatus.OK)
  async remove(
    @CurrentUser() actor: AuthenticatedUserContextDto,
    @Param('channelId') channelId: string,
  ) {
    const item = await this.commands.execute(
      new ChangeInAppChannelStatusCommand(
        channelId,
        InAppChannelStatus.DELETED,
        actor.userId,
      ),
    );
    return this.response(this.presenter.channel(item));
  }
}
