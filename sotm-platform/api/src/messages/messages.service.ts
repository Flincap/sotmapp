import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { createDownloadUrl, deleteFromR2, r2KeyFromUrl } from "../r2.provider";
import { PrismaService } from "../prisma/prisma.service";
import { CreateMessageDto } from "../dto/create-message.dto";
import { UpdateMessageDto } from "../dto/update-message.dto";
import { SpeakersService } from "../speakers/speakers.service";
import { SeriesService } from "../series/series.service";
import { SpecialMeetingsService } from "../special-meetings/special-meetings.service";
import { CategoriesService } from "../categories/categories.service";
import { Prisma } from "../../generated/prisma/client";

const MESSAGE_INCLUDE = {
  speaker: true,
  series: true,
  specialMeetingRef: true,
  categories: { include: { category: true } },
} satisfies Prisma.MessageInclude;

type MessageWithRelations = Prisma.MessageGetPayload<{
  include: typeof MESSAGE_INCLUDE;
}>;

/** Flattens the Prisma relational shape back to the flat contract the
 *  website/admin already consume (speaker/category as plain strings,
 *  seriesTitle/specialMeetingName as plain strings) — see the migration
 *  plan's note on preserving the REST contract shape. */
function toMessageDto(message: MessageWithRelations) {
  const { speaker, series, specialMeetingRef, categories, ...rest } = message;
  return {
    ...rest,
    speaker: speaker.name,
    seriesTitle: series?.title ?? null,
    specialMeetingName: specialMeetingRef?.name ?? null,
    category: categories.map(({ category }) => category.name),
  };
}

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    private prisma: PrismaService,
    private speakersService: SpeakersService,
    private seriesService: SeriesService,
    private specialMeetingsService: SpecialMeetingsService,
    private categoriesService: CategoriesService,
  ) {}

  private async resolveRelations(
    dto: Partial<CreateMessageDto>,
    current?: MessageWithRelations,
  ) {
    const speakerId = dto.speaker
      ? await this.speakersService.findOrCreateByName(dto.speaker)
      : undefined;

    let seriesId: string | null | undefined;
    if (dto.isSeries === false) {
      seriesId = null;
    } else if (dto.isSeries && dto.seriesTitle) {
      seriesId = await this.seriesService.findOrCreateByTitle(dto.seriesTitle);
    } else if (dto.isSeries === undefined && current?.isSeries === false) {
      seriesId = undefined;
    }

    let specialMeetingId: string | null | undefined;
    if (dto.specialMeeting === false) {
      specialMeetingId = null;
    } else if (dto.specialMeeting && dto.specialMeetingName) {
      specialMeetingId = await this.specialMeetingsService.findOrCreateByName(
        dto.specialMeetingName,
      );
    }

    const categoryIds = dto.category
      ? await Promise.all(
          dto.category.map((name) =>
            this.categoriesService.findOrCreateByName(name),
          ),
        )
      : undefined;

    return { speakerId, seriesId, specialMeetingId, categoryIds };
  }

  /** After a message is removed from a speaker/series/special-meeting, that
   *  row is deleted if it now has zero messages and wasn't created manually
   *  by an admin — mirrors the old Mongo shadow-collection cleanup. */
  private async cleanupOrphans(old: MessageWithRelations) {
    await Promise.all([
      this.prisma.speaker.deleteMany({
        where: { id: old.speakerId, manual: false, messages: { none: {} } },
      }),
      old.seriesId
        ? this.prisma.series.deleteMany({
            where: { id: old.seriesId, messages: { none: {} } },
          })
        : Promise.resolve(),
      old.specialMeetingId
        ? this.prisma.specialMeeting.deleteMany({
            where: {
              id: old.specialMeetingId,
              manual: false,
              messages: { none: {} },
            },
          })
        : Promise.resolve(),
    ]);
  }

  async create(createMessageDto: CreateMessageDto) {
    const { speakerId, seriesId, specialMeetingId, categoryIds } =
      await this.resolveRelations(createMessageDto);

    const message = await this.prisma.message.create({
      data: {
        title: createMessageDto.title,
        speakerId: speakerId as string,
        size: createMessageDto.size,
        downloadUrl: createMessageDto.downloadUrl,
        imageUrl: createMessageDto.imageUrl,
        date: createMessageDto.date,
        isSeries: createMessageDto.isSeries,
        seriesId: seriesId ?? undefined,
        specialMeeting: createMessageDto.specialMeeting,
        specialMeetingId: specialMeetingId ?? undefined,
        description: createMessageDto.description,
        duration: createMessageDto.duration,
        categories: categoryIds?.length
          ? { create: categoryIds.map((categoryId) => ({ categoryId })) }
          : undefined,
      },
      include: MESSAGE_INCLUDE,
    });

    return toMessageDto(message);
  }

  async getStats() {
    const [totalMessages, messagesByYear, messagesByCategory, speakers] =
      await Promise.all([
        this.prisma.message.count(),
        this.prisma.$queryRaw<{ _id: number; count: bigint }[]>`
          SELECT EXTRACT(YEAR FROM "date")::int AS "_id", COUNT(*) AS count
          FROM messages
          GROUP BY 1
          ORDER BY 1 DESC
        `,
        this.prisma.$queryRaw<{ _id: string; count: bigint }[]>`
          SELECT c.name AS "_id", COUNT(*) AS count
          FROM message_categories mc
          JOIN categories c ON c.id = mc.category_id
          GROUP BY c.name
          ORDER BY COUNT(*) DESC
        `,
        this.speakersService.findAll(),
      ]);

    const messagesBySpeaker = speakers.map((speaker) => ({
      _id: speaker.name,
      count: speaker.messageCount,
    }));

    return {
      totalMessages,
      messagesByYear: messagesByYear.map((row) => ({
        _id: row._id,
        count: Number(row.count),
      })),
      messagesByCategory: messagesByCategory.map((row) => ({
        _id: row._id,
        count: Number(row.count),
      })),
      messagesBySpeaker,
    };
  }

  private buildWhere(
    filters: Record<string, string>,
  ): Prisma.MessageWhereInput {
    const where: Prisma.MessageWhereInput = {};

    if (filters.year) {
      const year = parseInt(filters.year, 10);
      where.date = {
        gte: new Date(Date.UTC(year, 0, 1)),
        lt: new Date(Date.UTC(year + 1, 0, 1)),
      };
    }

    if (filters.category) {
      where.categories = {
        some: {
          category: {
            name: { contains: filters.category, mode: "insensitive" },
          },
        },
      };
    }

    if (filters.speaker) {
      where.speaker = {
        name: { contains: filters.speaker, mode: "insensitive" },
      };
    }

    if (filters.specialMeetingName) {
      where.specialMeetingRef = {
        name: { contains: filters.specialMeetingName, mode: "insensitive" },
      };
    }

    if (filters.search) {
      where.title = { contains: filters.search, mode: "insensitive" };
    }

    return where;
  }

  async findAllAdmin(filters: Record<string, string>) {
    const messages = await this.prisma.message.findMany({
      where: this.buildWhere(filters),
      orderBy: { createdAt: "desc" },
      include: MESSAGE_INCLUDE,
    });
    return messages.map(toMessageDto);
  }

  async findOne(id: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: MESSAGE_INCLUDE,
    });
    if (!message) throw new NotFoundException("Message not found!");
    return toMessageDto(message);
  }

  /** Files we host are saved under the message's title; links hosted
   * elsewhere are passed through unchanged. */
  async getDownloadUrl(id: string): Promise<string> {
    const { title, downloadUrl } = await this.findOne(id);
    const key = r2KeyFromUrl(downloadUrl);
    return key ? createDownloadUrl(key, title) : downloadUrl;
  }

  async findAll(
    filters: Record<string, string>,
    pagination: { page: number; limit: number },
    sortOptions?: { field: string; order: "asc" | "desc" },
  ) {
    const where = this.buildWhere(filters);
    const skip = (pagination.page - 1) * pagination.limit;
    const { field, order } = sortOptions ?? {
      field: "createdAt",
      order: "desc" as const,
    };
    // Many messages share a date. Without a second sort the database may put
    // them in a different order for each page, so some are skipped or repeated.
    const orderBy: Prisma.MessageOrderByWithRelationInput[] = [
      { [field]: order },
      { id: order },
    ];

    const [messages, totalMessages] = await Promise.all([
      this.prisma.message.findMany({
        where,
        orderBy,
        skip,
        take: pagination.limit,
        include: MESSAGE_INCLUDE,
      }),
      this.prisma.message.count({ where }),
    ]);

    const totalPages = Math.ceil(totalMessages / pagination.limit);

    if (pagination.page > totalPages && totalPages > 0) {
      throw new BadRequestException(
        `Page ${pagination.page} exceeds total pages (${totalPages}).`,
      );
    }

    return {
      data: messages.map(toMessageDto),
      totalMessages,
      currentPage: pagination.page,
      limit: pagination.limit,
      totalPages,
    };
  }

  async findFeatured() {
    const messages = await this.prisma.message.findMany({
      where: { featured: true },
      orderBy: { createdAt: "desc" },
      include: MESSAGE_INCLUDE,
    });
    return messages.map(toMessageDto);
  }

  async update(id: string, updateMessageDto: UpdateMessageDto) {
    const oldMessage = await this.prisma.message.findUnique({
      where: { id },
      include: MESSAGE_INCLUDE,
    });
    if (!oldMessage) throw new NotFoundException("Message not found!");

    const { speakerId, seriesId, specialMeetingId, categoryIds } =
      await this.resolveRelations(updateMessageDto, oldMessage);

    const speakerChanged = speakerId && speakerId !== oldMessage.speakerId;
    const seriesChanged =
      seriesId !== undefined && seriesId !== oldMessage.seriesId;
    const specialMeetingChanged =
      specialMeetingId !== undefined &&
      specialMeetingId !== oldMessage.specialMeetingId;

    const updatedMessage = await this.prisma.message.update({
      where: { id },
      data: {
        title: updateMessageDto.title,
        speakerId: speakerId,
        size: updateMessageDto.size,
        downloadUrl: updateMessageDto.downloadUrl,
        imageUrl: updateMessageDto.imageUrl,
        date: updateMessageDto.date,
        isSeries: updateMessageDto.isSeries,
        seriesId,
        specialMeeting: updateMessageDto.specialMeeting,
        specialMeetingId,
        description: updateMessageDto.description,
        duration: updateMessageDto.duration,
        categories: categoryIds
          ? {
              deleteMany: {},
              create: categoryIds.map((categoryId) => ({ categoryId })),
            }
          : undefined,
      },
      include: MESSAGE_INCLUDE,
    });

    if (speakerChanged || seriesChanged || specialMeetingChanged) {
      await this.cleanupOrphans(oldMessage);
    }

    return toMessageDto(updatedMessage);
  }

  async delete(id: string) {
    const message = await this.prisma.message.findUnique({
      where: { id },
      include: MESSAGE_INCLUDE,
    });
    if (!message) throw new NotFoundException("Message not found!");

    await this.prisma.message.delete({ where: { id } });
    await this.cleanupOrphans(message);
    await this.deleteUnusedFiles([message.downloadUrl, message.imageUrl]);

    return toMessageDto(message);
  }

  /** Removes our R2 files for a deleted message, unless another message
   *  still links to the same file. A failure here is logged, not thrown: the
   *  message is already gone, and `npm run cleanup:r2` catches leftovers. */
  private async deleteUnusedFiles(urls: (string | null)[]) {
    for (const url of urls) {
      const key = r2KeyFromUrl(url);
      if (!url || !key) continue;
      const stillUsed = await this.prisma.message.count({
        where: { OR: [{ downloadUrl: url }, { imageUrl: url }] },
      });
      if (stillUsed > 0) continue;
      try {
        await deleteFromR2(key);
      } catch (err) {
        this.logger.warn(
          `Couldn't delete ${key} from R2; npm run cleanup:r2 will catch it.`,
          err instanceof Error ? err.stack : String(err),
        );
      }
    }
  }

  async toggleFeatured(id: string) {
    const message = await this.prisma.message.findUnique({ where: { id } });
    if (!message) throw new NotFoundException("Message not found!");

    if (!message.featured) {
      const featuredCount = await this.prisma.message.count({
        where: { featured: true },
      });
      if (featuredCount >= 4) {
        throw new BadRequestException(
          "Maximum of 4 featured sermons allowed. Please unfeature another sermon first.",
        );
      }
    }

    const updated = await this.prisma.message.update({
      where: { id },
      data: { featured: !message.featured },
      include: MESSAGE_INCLUDE,
    });

    return toMessageDto(updated);
  }
}
