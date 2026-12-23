import {
  Body,
  Controller,
  Post,
  Request,
  UseGuards,
  Get,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { LocalAuthGuard } from "./local-auth.guard";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { PasswordResetDto } from "../dto/password-reset.dto";
import type { AdminRole } from "../../generated/prisma/enums";

interface AuthenticatedRequest {
  user: {
    id: string;
    email: string;
    role: AdminRole;
  };
}

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(LocalAuthGuard)
  @Post("signin")
  signIn(@Request() req: AuthenticatedRequest) {
    return this.authService.signIn(req.user);
  }

  @UseGuards(JwtAuthGuard)
  @Get("validate")
  validateToken(@Request() req: AuthenticatedRequest) {
    return {
      isValid: true,
      user: req.user,
    };
  }

  @Post("reset-password")
  async resetPassword(@Body() passwordResetDto: PasswordResetDto) {
    return this.authService.resetPassword(passwordResetDto);
  }
}
