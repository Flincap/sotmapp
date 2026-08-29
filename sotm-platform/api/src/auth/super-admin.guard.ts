import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";

interface RequestWithAdmin {
  user: { isSuperAdmin: boolean };
}

@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithAdmin>();

    if (!request.user.isSuperAdmin) {
      throw new UnauthorizedException("You are not a super admin.");
    }

    return true;
  }
}
