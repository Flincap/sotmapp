import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { cleanName } from "../clean-name";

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

  /** Same name ignoring case and surrounding spaces, so "easter convention "
   *  and "Easter Convention" are treated as one meeting. */
  private findByName(name: string, excludeId?: string) {
    return this.prisma.specialMeeting.findFirst({
      where: {
        name: { equals: name, mode: "insensitive" },
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
    });
  }

  /** Created on the Special Meetings page; kept even while it has no messages. */
  async create(rawName: string) {
    const name = cleanName(rawName);
    if (await this.findByName(name)) {
      throw new BadRequestException(
        "A special meeting with this name already exists",
      );
    }
    return this.prisma.specialMeeting.create({ data: { name, manual: true } });
  }

  /** Resolves a special-meeting name (from a message DTO) to its id, reusing
   *  an existing meeting whose name differs only in case or spacing, and
   *  creating the row on first use. */
  async findOrCreateByName(rawName: string): Promise<string> {
    const name = cleanName(rawName);
    const existing = await this.findByName(name);
    if (existing) return existing.id;
    const specialMeeting = await this.prisma.specialMeeting.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    return specialMeeting.id;
  }

  /** Renames a special meeting. If another meeting already has the new name,
   *  its messages are merged into that one and this meeting is removed, which
   *  is how a misspelt duplicate gets fixed. */
  async rename(id: string, rawName: string) {
    const name = cleanName(rawName);

    const meeting = await this.prisma.specialMeeting.findUnique({
      where: { id },
    });
    if (!meeting) throw new NotFoundException("Special meeting not found");
    if (meeting.name === name) return { id, name, merged: false };

    const target = await this.findByName(name, id);
    if (!target) {
      await this.prisma.specialMeeting.update({
        where: { id },
        data: { name },
      });
      return { id, name, merged: false };
    }

    await this.prisma.$transaction([
      this.prisma.message.updateMany({
        where: { specialMeetingId: id },
        data: { specialMeetingId: target.id },
      }),
      this.prisma.specialMeeting.delete({ where: { id } }),
    ]);
    return { id: target.id, name: target.name, merged: true };
  }

  /** Only empty meetings can be deleted, so no message loses its meeting. */
  async delete(id: string) {
    const meeting = await this.prisma.specialMeeting.findUnique({
      where: { id },
      include: { _count: { select: { messages: true } } },
    });
    if (!meeting) throw new NotFoundException("Special meeting not found");
    if (meeting._count.messages > 0) {
      throw new BadRequestException(
        "This special meeting still has messages. Move them first, or rename it into another meeting.",
      );
    }
    await this.prisma.specialMeeting.delete({ where: { id } });
    return { id };
  }
}
