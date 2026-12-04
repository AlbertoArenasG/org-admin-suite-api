import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Param,
  Post,
  Put,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Response } from 'express';
import {
  AuthenticatedUserContextDto,
  CustomerServiceRecordDocumentType,
} from '@application/dto';
import { CurrentUser, RequirePermission } from '@src/common/decorators';
import {
  CreateCustomerServiceRecordRequestDto,
  GetCustomerServiceRecordsRequestDto,
  CustomerServiceRecordReportKindRequestDto,
  GetCustomerServiceRecordTimelineRequestDto,
  UpdateCustomerServiceRecordAssetRequestDto,
  UpdateCustomerServiceRecordBillingStatusRequestDto,
  UpdateCustomerServiceRecordBillingInstructionsRequestDto,
  UpdateCustomerServiceRecordCustomerRequestDto,
  UpdateCustomerServiceRecordDetailsRequestDto,
  UpdateCustomerServiceRecordDocumentRequestDto,
  UpdateCustomerServiceRecordProviderRequestDto,
} from '@infra/api/dto';
import { JwtAuthGuard, PermissionsGuard } from '@infra/api/guards';
import { CustomerServiceRecordPresenter } from '@infra/api/presenters/customer-service-record';
import { ApiResponseBuilder } from '@infra/api/responses/api-response.builder';
import {
  CreateCustomerServiceRecordCommandAdapter,
  DeleteCustomerServiceRecordCommandAdapter,
  UpdateCustomerServiceRecordAssetCommandAdapter,
  UpdateCustomerServiceRecordBillingStatusCommandAdapter,
  UpdateCustomerServiceRecordBillingInstructionsCommandAdapter,
  UpdateCustomerServiceRecordCustomerCommandAdapter,
  UpdateCustomerServiceRecordDetailsCommandAdapter,
  UpdateCustomerServiceRecordDocumentCommandAdapter,
  UpdateCustomerServiceRecordProviderCommandAdapter,
} from '@infra/cqrs/commands';
import {
  GetCustomerServiceRecordByIdQuery,
  GetCustomerServiceRecordBillingStatusOptionsQuery,
  GetCustomerServiceRecordsQuery,
  ExportCustomerServiceRecordsQuery,
  GetCustomerServiceRecordTimelineQuery,
} from '@infra/cqrs/queries';
import { SuccessMessageService } from '@infra/i18n/services/success-message.service';
import { CustomerServiceRecordXlsxService } from '@infra/reports/customer-service-record-xlsx.service';
import { customerServiceRecordReportFilename } from '@infra/reports/customer-service-record-report-filename';
@Controller('v1/customer-service-records')
export class CustomerServiceRecordController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly presenter: CustomerServiceRecordPresenter,
    private readonly successMsgService: SuccessMessageService,
    private readonly xlsxService: CustomerServiceRecordXlsxService,
  ) {}
  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'CREATE')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Body() body: CreateCustomerServiceRecordRequestDto,
  ) {
    const result = await this.commandBus.execute(
      CreateCustomerServiceRecordCommandAdapter.create(
        body.toDomain(user.userId),
      ),
    );
    return this.response(
      this.presenter.toViewResponse(result),
      HttpStatus.CREATED,
    );
  }
  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'READ')
  async findAll(@Query() query: GetCustomerServiceRecordsRequestDto) {
    const result = await this.queryBus.execute(
      GetCustomerServiceRecordsQuery.create(query.toDomain()),
    );
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(this.presenter.toCollection(result.items))
      .withPagination(result.page, result.perPage, result.total)
      .withStatus(HttpStatus.OK)
      .build();
  }
  @Get('exports/:reportKind')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'READ')
  async exportReport(
    @Param() params: CustomerServiceRecordReportKindRequestDto,
    @Query() query: GetCustomerServiceRecordsRequestDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const items = await this.queryBus.execute(
      ExportCustomerServiceRecordsQuery.create(query.toDomain()),
    );
    const filename = customerServiceRecordReportFilename(
      params.reportKind,
      'administration',
    );
    response.set({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    });
    return new StreamableFile(
      this.xlsxService.create(params.reportKind, items),
    );
  }
  @Get('timeline')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'READ')
  async findTimeline(
    @Query() query: GetCustomerServiceRecordTimelineRequestDto,
  ) {
    const result = await this.queryBus.execute(
      GetCustomerServiceRecordTimelineQuery.create(query.toDomain()),
    );
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(this.presenter.toTimelineCollection(result.items))
      .withPagination(result.page, result.perPage, result.total)
      .withStatus(HttpStatus.OK)
      .build();
  }
  @Get('billing-statuses/options')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'READ')
  async billingStatusOptions() {
    const result = await this.queryBus.execute(
      GetCustomerServiceRecordBillingStatusOptionsQuery.create(),
    );
    return this.response(
      this.presenter.toBillingStatusOptions(result),
      HttpStatus.OK,
    );
  }
  @Get(':recordId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'READ')
  async findOne(@Param('recordId') recordId: string) {
    const result = await this.queryBus.execute(
      GetCustomerServiceRecordByIdQuery.create(recordId),
    );
    return this.response(this.presenter.toViewResponse(result), HttpStatus.OK);
  }
  @Put(':recordId/details')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'UPDATE')
  async updateDetails(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Param('recordId') recordId: string,
    @Body() body: UpdateCustomerServiceRecordDetailsRequestDto,
  ) {
    const result = await this.commandBus.execute(
      UpdateCustomerServiceRecordDetailsCommandAdapter.create(
        body.toDomain(recordId, user.userId),
      ),
    );
    return this.response(this.presenter.toViewResponse(result), HttpStatus.OK);
  }
  @Patch(':recordId/billing-status')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'UPDATE')
  async updateBillingStatus(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Param('recordId') recordId: string,
    @Body() body: UpdateCustomerServiceRecordBillingStatusRequestDto,
  ) {
    const result = await this.commandBus.execute(
      UpdateCustomerServiceRecordBillingStatusCommandAdapter.create(
        body.toDomain(recordId, user.userId),
      ),
    );
    return this.response(this.presenter.toViewResponse(result), HttpStatus.OK);
  }
  @Patch(':recordId/billing-instructions')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'UPDATE')
  async updateBillingInstructions(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Param('recordId') recordId: string,
    @Body() body: UpdateCustomerServiceRecordBillingInstructionsRequestDto,
  ) {
    const result = await this.commandBus.execute(
      UpdateCustomerServiceRecordBillingInstructionsCommandAdapter.create(
        body.toDomain(recordId, user.userId),
      ),
    );
    return this.response(this.presenter.toViewResponse(result), HttpStatus.OK);
  }
  @Put(':recordId/customer')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'UPDATE')
  async updateCustomer(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Param('recordId') recordId: string,
    @Body() body: UpdateCustomerServiceRecordCustomerRequestDto,
  ) {
    const result = await this.commandBus.execute(
      UpdateCustomerServiceRecordCustomerCommandAdapter.create(
        body.toDomain(recordId, user.userId),
      ),
    );
    return this.response(this.presenter.toViewResponse(result), HttpStatus.OK);
  }
  @Put(':recordId/provider')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'UPDATE')
  async updateProvider(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Param('recordId') recordId: string,
    @Body() body: UpdateCustomerServiceRecordProviderRequestDto,
  ) {
    const result = await this.commandBus.execute(
      UpdateCustomerServiceRecordProviderCommandAdapter.create(
        body.toDomain(recordId, user.userId),
      ),
    );
    return this.response(this.presenter.toViewResponse(result), HttpStatus.OK);
  }
  @Patch(':recordId/assets/:assetId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'UPDATE')
  async updateAsset(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Param('recordId') recordId: string,
    @Param('assetId') assetId: string,
    @Body() body: UpdateCustomerServiceRecordAssetRequestDto,
  ) {
    const result = await this.commandBus.execute(
      UpdateCustomerServiceRecordAssetCommandAdapter.create(
        body.toDomain(recordId, assetId, user.userId),
      ),
    );
    return this.response(this.presenter.toViewResponse(result), HttpStatus.OK);
  }
  @Put(':recordId/documents/:documentType')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'UPDATE')
  async updateDocument(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Param('recordId') recordId: string,
    @Param('documentType') documentType: string,
    @Body() body: UpdateCustomerServiceRecordDocumentRequestDto,
  ) {
    const result = await this.commandBus.execute(
      UpdateCustomerServiceRecordDocumentCommandAdapter.create(
        body.toDomain(
          recordId,
          documentType as CustomerServiceRecordDocumentType,
          user.userId,
        ),
      ),
    );
    return this.response(this.presenter.toViewResponse(result), HttpStatus.OK);
  }
  @Delete(':recordId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission('customer_service_records', 'DELETE')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @CurrentUser() user: AuthenticatedUserContextDto,
    @Param('recordId') recordId: string,
  ) {
    await this.commandBus.execute(
      DeleteCustomerServiceRecordCommandAdapter.create({
        recordId,
        actorUserId: user.userId,
      }),
    );
  }
  private response(data: unknown, status: HttpStatus) {
    return ApiResponseBuilder.create()
      .withSuccessMessage(this.successMsgService.getMsg('DEFAULT'))
      .withData(data)
      .withStatus(status)
      .build();
  }
}
