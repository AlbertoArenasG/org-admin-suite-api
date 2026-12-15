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

import {
  CurrentUser,
  RequirePermission,
  RequireAuxiliaryCapability,
} from '@src/common/decorators';
import { ApiResponseBuilder } from '@infra/api/responses/api-response.builder';
import {
  CreateUserRequestDto,
  GetUsersRequestDto,
  GetUserOptionsRequestDto,
  UpdateMyProfileRequestDto,
  UpdateUserPasswordRequestDto,
  UpdateUserRequestDto,
} from '@infra/api/dto/user';
import { UserLookupPresenter, UserPresenter } from '@infra/api/presenters/user';
import { RolePresenter } from '@infra/api/presenters/role';
import {
  CreateUserAndNotifyCommandAdapter,
  DeleteUserCommandAdapter,
  UpdateMyProfileCommandAdapter,
  UpdateUserPasswordCommandAdapter,
  UpdateUserCommandAdapter,
} from '@infra/cqrs/commands';
import {
  GetUserByIdQuery,
  GetAssignableRolesQuery,
  GetUsersQuery,
  GetUserOptionsQuery,
} from '@infra/cqrs/queries';
import { SuccessMessageService } from '@infra/i18n/services/success-message.service';
import {
  AuxiliaryCapabilitiesGuard,
  JwtAuthGuard,
  PermissionsGuard,
} from '@infra/api/guards';
import { AuthenticatedUserContextDto } from '@application/dto';

@Controller('v1/users')
export class UserController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly presenter: UserPresenter,
    private readonly lookupPresenter: UserLookupPresenter,
    private readonly rolePresenter: RolePresenter,
    private readonly successMsgService: SuccessMessageService,
  ) {}

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateProfile(
    @CurrentUser() currentUser: AuthenticatedUserContextDto,
    @Body() body: UpdateMyProfileRequestDto,
  ) {
    const command = UpdateMyProfileCommandAdapter.create(
      body.toDomain(currentUser.userId),
    );
    const result = await this.commandBus.execute(command);
    const data = await this.presenter.toUserResponse(result);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('USER.UPDATED'))
      .withData(data)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getProfile(@CurrentUser() currentUser: AuthenticatedUserContextDto) {
    const result = await this.queryBus.execute(
      GetUserByIdQuery.create(currentUser.userId, currentUser.systemRole),
    );
    const data = await this.presenter.toUserResponse(result);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(data)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('users', 'READ')
  @HttpCode(HttpStatus.OK)
  async findAll(
    @CurrentUser() currentUser: AuthenticatedUserContextDto,
    @Query() query: GetUsersRequestDto,
  ) {
    const result = await this.queryBus.execute(
      GetUsersQuery.create(query.toDomain(currentUser.systemRole)),
    );

    const data = await this.presenter.toUsersResponse(result.items);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(data)
      .withPagination(result.page, result.perPage, result.total)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Get('roles')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('user_registration_invitations', 'CREATE')
  @HttpCode(HttpStatus.OK)
  async roles(@CurrentUser() currentUser: AuthenticatedUserContextDto) {
    const result = await this.queryBus.execute(
      GetAssignableRolesQuery.create({
        actorSystemRole: currentUser.systemRole,
      }),
    );

    const data = this.rolePresenter.toOptionsResponse(result);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(data)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Get('options')
  @UseGuards(JwtAuthGuard, AuxiliaryCapabilitiesGuard)
  @RequireAuxiliaryCapability('users', 'read_options')
  @HttpCode(HttpStatus.OK)
  async options(
    @CurrentUser() currentUser: AuthenticatedUserContextDto,
    @Query() query: GetUserOptionsRequestDto,
  ) {
    const result = await this.queryBus.execute(
      GetUserOptionsQuery.create({
        ...query.toDomain(),
        actorSystemRole: currentUser.systemRole,
      }),
    );
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(this.lookupPresenter.toCollectionResponse(result.items))
      .withPagination(result.page, result.perPage, result.total)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Get('creation-roles')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('users', 'CREATE')
  @HttpCode(HttpStatus.OK)
  async creationRoles(@CurrentUser() currentUser: AuthenticatedUserContextDto) {
    const result = await this.queryBus.execute(
      GetAssignableRolesQuery.create({
        actorSystemRole: currentUser.systemRole,
      }),
    );
    const data = this.rolePresenter.toOptionsResponse(result);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(data)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('users', 'CREATE')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() currentUser: AuthenticatedUserContextDto,
    @Body() body: CreateUserRequestDto,
  ) {
    const result = await this.commandBus.execute(
      CreateUserAndNotifyCommandAdapter.create(
        body.toDomain(),
        currentUser.systemRole,
      ),
    );
    const data = await this.presenter.toUserResponse(result);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('USER.CREATED'))
      .withData(data)
      .withStatus(HttpStatus.CREATED)
      .build();
  }

  @Get(':userId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('users', 'READ')
  @HttpCode(HttpStatus.OK)
  async findOne(
    @CurrentUser() currentUser: AuthenticatedUserContextDto,
    @Param('userId') userId: string,
  ) {
    const result = await this.queryBus.execute(
      GetUserByIdQuery.create(userId, currentUser.systemRole, true),
    );
    const data = await this.presenter.toUserResponse(result);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(data)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Patch(':userId/password')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('users', 'UPDATE_PASSWORD')
  @HttpCode(HttpStatus.OK)
  async updatePassword(
    @CurrentUser() currentUser: AuthenticatedUserContextDto,
    @Param('userId') userId: string,
    @Body() body: UpdateUserPasswordRequestDto,
  ) {
    await this.commandBus.execute(
      UpdateUserPasswordCommandAdapter.create(
        body.toDomain(userId, currentUser.systemRole, currentUser.userId),
      ),
    );

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('USER.UPDATED'))
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Patch(':userId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('users', 'UPDATE')
  @HttpCode(HttpStatus.OK)
  async update(
    @CurrentUser() currentUser: AuthenticatedUserContextDto,
    @Param('userId') userId: string,
    @Body() body: UpdateUserRequestDto,
  ) {
    const command = UpdateUserCommandAdapter.create(
      body.toDomain(userId, currentUser.systemRole, currentUser.userId),
    );
    const result = await this.commandBus.execute(command);
    const data = await this.presenter.toUserResponse(result);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('USER.UPDATED'))
      .withData(data)
      .withStatus(HttpStatus.OK)
      .build();
  }

  @Delete(':userId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('users', 'DELETE')
  @HttpCode(HttpStatus.OK)
  async delete(
    @CurrentUser() currentUser: AuthenticatedUserContextDto,
    @Param('userId') userId: string,
  ) {
    const command = DeleteUserCommandAdapter.create({
      userId,
      actorSystemRole: currentUser.systemRole,
      actorUserId: currentUser.userId,
    });

    await this.commandBus.execute(command);

    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('USER.DELETED'))
      .withStatus(HttpStatus.OK)
      .build();
  }
}
