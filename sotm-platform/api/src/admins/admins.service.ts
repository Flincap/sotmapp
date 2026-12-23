import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AdminDto } from "../dto/admin.dto";
import * as bcrypt from "bcrypt";

const ADMIN_PUBLIC_FIELDS = {
  id: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class AdminsService {
  constructor(private prisma: PrismaService) {}

  async findOne(email: string) {
    const admin = await this.prisma.admin.findUnique({ where: { email } });
    if (!admin) throw new NotFoundException("Admin not found!");
    return admin;
  }

  /** Like findOne, but without the password hash: safe to send to clients. */
  async findPublic(email: string) {
    const admin = await this.prisma.admin.findUnique({
      where: { email },
      select: ADMIN_PUBLIC_FIELDS,
    });
    if (!admin) throw new NotFoundException("Admin not found!");
    return admin;
  }

  async findAll() {
    return this.prisma.admin.findMany({ select: ADMIN_PUBLIC_FIELDS });
  }

  async createAdmin(adminDto: AdminDto) {
    const existingAdmin = await this.prisma.admin.findUnique({
      where: { email: adminDto.email },
    });
    if (existingAdmin) {
      throw new BadRequestException("Admin with this email already exists.");
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminDto.password, salt);

    return this.prisma.admin.create({
      data: { email: adminDto.email, password: hashedPassword },
      select: ADMIN_PUBLIC_FIELDS,
    });
  }

  async deleteAdmin(id: string) {
    try {
      return await this.prisma.admin.delete({ where: { id } });
    } catch {
      throw new NotFoundException("Admin not found!");
    }
  }
}
