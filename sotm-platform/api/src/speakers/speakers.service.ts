import { BadRequestException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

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
    const trimmed = name.trim();
    if (!trimmed) throw new BadRequestException("Speaker name is required");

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
  async findOrCreateByName(name: string): Promise<string> {
    const speaker = await this.prisma.speaker.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    return speaker.id;
  }
}
