import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { messages: true } } },
    });
    return categories.map(({ _count, ...category }) => ({
      ...category,
      messageCount: _count.messages,
    }));
  }

  async create(name: string) {
    const trimmed = name.trim();
    if (!trimmed) throw new BadRequestException("Category name is required");

    const existing = await this.prisma.category.findFirst({
      where: { name: { equals: trimmed, mode: "insensitive" } },
    });
    if (existing) {
      throw new BadRequestException("A category with this name already exists");
    }

    return this.prisma.category.create({
      data: { name: trimmed, manual: true },
    });
  }

  /** Resolves a category name (from a message DTO) to its id, creating the
   *  category row on first use. */
  async findOrCreateByName(name: string): Promise<string> {
    const category = await this.prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    return category.id;
  }
}
