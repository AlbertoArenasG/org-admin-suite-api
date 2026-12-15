import { Module, Global } from '@nestjs/common';

import * as services from '@application/services';
import * as useCases from '@application/use-cases';
import { GetInAppEventTypeOptionsUseCase } from '@application/use-cases/in-app-channel/get-in-app-event-type-options.use-case';

const serviceList = Object.values(services);
const useCaseList = Object.values(useCases);

@Global()
@Module({
  providers: [...serviceList, ...useCaseList, GetInAppEventTypeOptionsUseCase],
  exports: [...serviceList, ...useCaseList, GetInAppEventTypeOptionsUseCase],
})
export class GlobalApplicationModule {}
