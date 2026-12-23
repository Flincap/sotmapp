import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { AdminRole } from "../../generated/prisma/enums";

interface RequestWithAdmin {
  user: { role: AdminRole };
}

@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithAdmin>();

    if (request.user.role !== AdminRole.SUPER_ADMIN) {
      throw new UnauthorizedException("You are not a super admin.");
    }

    return true;
  }
}
