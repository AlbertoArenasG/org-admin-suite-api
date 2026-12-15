import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthenticatedUserContextDto } from '@application/dto';
import { InAppChannelAccessService } from '@application/services/in-app-channel/in-app-channel-access.service';
import { AuthorizationException } from '@domain/exceptions';

@Injectable()
export class InAppChannelAccessGuard implements CanActivate {
  constructor(private readonly access: InAppChannelAccessService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const actor = request.authContext as
      | AuthenticatedUserContextDto
      | undefined;
    if (!actor) throw AuthorizationException.authContextMissing();
    await this.access.readable(request.params.channelId, actor);
    return true;
  }
}
