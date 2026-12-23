import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { cleanName } from "../clean-name";

@Injectable()
export class SeriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const series = await this.prisma.series.findMany({
      orderBy: { title: "asc" },
      include: { _count: { select: { messages: true } } },
    });
    return series.map(({ _count, ...s }) => ({
      ...s,
      messageCount: _count.messages,
    }));
  }

  /** Resolves a series title (from a message DTO) to its id, creating the
   *  series row on first use. */
  async findOrCreateByTitle(rawTitle: string): Promise<string> {
    const title = cleanName(rawTitle);
    // Reuse a row whose title differs only in case or spacing.
    const existing = await this.prisma.series.findFirst({
      where: { title: { equals: title, mode: "insensitive" } },
    });
    if (existing) return existing.id;
    const series = await this.prisma.series.upsert({
      where: { title },
      update: {},
      create: { title },
    });
    return series.id;
  }
}
