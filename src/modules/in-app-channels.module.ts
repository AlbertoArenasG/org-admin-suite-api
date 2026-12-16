import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { InAppChannelController } from '@infra/api/controllers/in-app-channel/in-app-channel.controller';
import { InAppNotificationController } from '@infra/api/controllers/in-app-channel/in-app-notification.controller';
import { InAppChannelAccessGuard } from '@infra/api/guards/in-app-channel-access.guard';
import { InAppChannelPresenter } from '@infra/api/presenters/in-app-channel/in-app-channel.presenter';
import { InAppChannelAccessService } from '@application/services/in-app-channel/in-app-channel-access.service';
import { PublishInAppEntryService } from '@application/services/in-app-channel/publish-in-app-entry.service';
import { CreateInAppChannelUseCase } from '@application/use-cases/in-app-channel/create-in-app-channel.use-case';
import { UpdateInAppChannelUseCase } from '@application/use-cases/in-app-channel/update-in-app-channel.use-case';
import { ChangeInAppChannelStatusUseCase } from '@application/use-cases/in-app-channel/change-in-app-channel-status.use-case';
import { InAppChannelInputService } from '@application/use-cases/in-app-channel/in-app-channel-input.service';
import { ListInAppChannelsUseCase } from '@application/use-cases/in-app-channel/list-in-app-channels.use-case';
import { ListInAppEntriesUseCase } from '@application/use-cases/in-app-channel/list-in-app-entries.use-case';
import { ListInAppEntryWindowUseCase } from '@application/use-cases/in-app-channel/list-in-app-entry-window.use-case';
import { ListInAppNotificationsUseCase } from '@application/use-cases/in-app-channel/list-in-app-notifications.use-case';
import { ReadInAppNotificationUseCase } from '@application/use-cases/in-app-channel/read-in-app-notification.use-case';
import { ReadInAppChannelUseCase } from '@application/use-cases/in-app-channel/read-in-app-channel.use-case';
import { GetInAppUnreadCountsUseCase } from '@application/use-cases/in-app-channel/get-in-app-unread-counts.use-case';
import {
  IInAppChannelRepositoryToken,
  IInAppChannelEntryRepositoryToken,
  IInAppNotificationRepositoryToken,
  IInAppChannelReadRepositoryToken,
} from '@domain/ports/repositories/in-app-channel';
import { MongooseInAppChannelRepository } from '@infra/persistence/mongoose/repositories/in-app-channel/mongoose-in-app-channel.repository';
import { MongooseInAppChannelEntryRepository } from '@infra/persistence/mongoose/repositories/in-app-channel/mongoose-in-app-channel-entry.repository';
import { MongooseInAppNotificationRepository } from '@infra/persistence/mongoose/repositories/in-app-channel/mongoose-in-app-notification.repository';
import { MongooseInAppChannelReadRepository } from '@infra/persistence/mongoose/repositories/in-app-channel/mongoose-in-app-channel-read.repository';
import {
  CreateInAppChannelHandler,
  UpdateInAppChannelHandler,
  ChangeInAppChannelStatusHandler,
  ReadInAppNotificationHandler,
  ReadInAppChannelHandler,
} from '@infra/cqrs/commands/in-app-channel/in-app-channel.commands';
import {
  ListInAppChannelsHandler,
  ListInAppEntriesHandler,
  ListInAppEntryWindowHandler,
  ListInAppNotificationsHandler,
  GetInAppUnreadCountsHandler,
} from '@infra/cqrs/queries/in-app-channel/in-app-channel.queries';

@Module({
  imports: [CqrsModule],
  controllers: [InAppChannelController, InAppNotificationController],
  providers: [
    {
      provide: IInAppChannelRepositoryToken,
      useClass: MongooseInAppChannelRepository,
    },
    {
      provide: IInAppChannelEntryRepositoryToken,
      useClass: MongooseInAppChannelEntryRepository,
    },
    {
      provide: IInAppNotificationRepositoryToken,
      useClass: MongooseInAppNotificationRepository,
    },
    {
      provide: IInAppChannelReadRepositoryToken,
      useClass: MongooseInAppChannelReadRepository,
    },
    InAppChannelAccessService,
    InAppChannelInputService,
    PublishInAppEntryService,
    CreateInAppChannelUseCase,
    UpdateInAppChannelUseCase,
    ChangeInAppChannelStatusUseCase,
    ListInAppChannelsUseCase,
    ListInAppEntriesUseCase,
    ListInAppEntryWindowUseCase,
    ListInAppNotificationsUseCase,
    ReadInAppNotificationUseCase,
    ReadInAppChannelUseCase,
    GetInAppUnreadCountsUseCase,
    CreateInAppChannelHandler,
    UpdateInAppChannelHandler,
    ChangeInAppChannelStatusHandler,
    ListInAppChannelsHandler,
    ListInAppEntriesHandler,
    ListInAppEntryWindowHandler,
    ListInAppNotificationsHandler,
    ReadInAppNotificationHandler,
    ReadInAppChannelHandler,
    GetInAppUnreadCountsHandler,
    InAppChannelAccessGuard,
    InAppChannelPresenter,
  ],
  exports: [PublishInAppEntryService],
})
export class InAppChannelsModule {}
