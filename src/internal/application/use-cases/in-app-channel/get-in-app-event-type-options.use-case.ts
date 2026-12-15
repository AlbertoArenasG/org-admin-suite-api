import { Injectable } from '@nestjs/common';
import { IN_APP_EVENT_TYPES_CATALOG } from '@application/services/in-app-channel/in-app-event-type.catalog';

@Injectable()
export class GetInAppEventTypeOptionsUseCase {
  execute() {
    return [...IN_APP_EVENT_TYPES_CATALOG];
  }
}
