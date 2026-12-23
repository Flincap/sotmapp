import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { cleanName } from "../clean-name";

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
    const trimmed = cleanName(name);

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
  async findOrCreateByName(rawName: string): Promise<string> {
    const name = cleanName(rawName);
    // Reuse a row whose name differs only in case or spacing.
    const existing = await this.prisma.category.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
    });
    if (existing) return existing.id;
    const category = await this.prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    return category.id;
  }
}
