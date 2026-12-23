import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { cleanName } from "../clean-name";

@Injectable()
export class SpeakersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const speakers = await this.prisma.speaker.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { messages: true } } },
    });
    return speakers.map(({ _count, ...speaker }) => ({
      ...speaker,
      messageCount: _count.messages,
    }));
  }

  async create(name: string) {
    const trimmed = cleanName(name);

    const existing = await this.prisma.speaker.findFirst({
      where: { name: { equals: trimmed, mode: "insensitive" } },
    });
    if (existing) {
      throw new BadRequestException("A speaker with this name already exists");
    }

    return this.prisma.speaker.create({
      data: { name: trimmed, manual: true },
    });
  }

  /** Resolves a speaker name (from a message DTO) to its id, creating the
   *  speaker row on first use. Used by MessagesService so callers never deal
   *  with speaker ids directly. */
  async findOrCreateByName(rawName: string): Promise<string> {
    const name = cleanName(rawName);
    // Reuse a row whose name differs only in case or spacing.
    const existing = await this.prisma.speaker.findFirst({
      where: { name: { equals: name, mode: "insensitive" } },
    });
    if (existing) return existing.id;
    const speaker = await this.prisma.speaker.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    return speaker.id;
  }
}
