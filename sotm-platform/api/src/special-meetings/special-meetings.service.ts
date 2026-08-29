import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class SpecialMeetingsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const specialMeetings = await this.prisma.specialMeeting.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { messages: true } } },
    });
    return specialMeetings.map(({ _count, ...meeting }) => ({
      ...meeting,
      messageCount: _count.messages,
    }));
  }

  /** Resolves a special-meeting name (from a message DTO) to its id,
   *  creating the row on first use. */
  async findOrCreateByName(name: string): Promise<string> {
    const specialMeeting = await this.prisma.specialMeeting.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    return specialMeeting.id;
  }
}
