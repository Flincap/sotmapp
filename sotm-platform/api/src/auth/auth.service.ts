import {
  Injectable,
  UnauthorizedException,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import * as bcrypt from "bcrypt";
import { AdminsService } from "../admins/admins.service";
import { JwtService } from "@nestjs/jwt";
import { PasswordResetDto } from "../dto/password-reset.dto";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private adminsService: AdminsService,
    private jwtService: JwtService,
  ) {}

  async validateAdmin(email: string, password: string) {
    try {
      const admin = await this.adminsService.findOne(email);

      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        throw new UnauthorizedException("Incorrect password");
      }

      return admin;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new UnauthorizedException("Email not registered");
      }

      throw error;
    }
  }

  signIn(admin: { email: string; id: string }) {
    const payload = { email: admin.email, sub: admin.id };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async resetPassword(passwordResetDto: PasswordResetDto) {
    const { email, currentPassword, newPassword } = passwordResetDto;

    const admin = await this.validateAdmin(email, currentPassword);

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await this.prisma.admin.update({
      where: { id: admin.id },
      data: { password: hashedPassword },
    });

    return { message: "Password updated successfully" };
  }
}
