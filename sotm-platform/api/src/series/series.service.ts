import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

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
  async findOrCreateByTitle(title: string): Promise<string> {
    const series = await this.prisma.series.upsert({
      where: { title },
      update: {},
      create: { title },
    });
    return series.id;
  }
}
