import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Redirect,
  UseGuards,
} from "@nestjs/common";
import { MessagesService } from "./messages.service";
import { CreateMessageDto } from "../dto/create-message.dto";
import { UpdateMessageDto } from "../dto/update-message.dto";
import { UseInterceptors, UploadedFile } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { createUploadUrl, uploadToR2 } from "../r2.provider";
import { AudioUploadDto } from "../dto/audio-upload.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";

@Controller("messages")
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @UseGuards(JwtAuthGuard)
  @Get("/admin/all")
  findAllAdmin(@Query() query: Record<string, string>) {
    return this.messagesService.findAllAdmin(query);
  }

  @Get("/featured")
  findFeatured() {
    return this.messagesService.findFeatured();
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id/toggle-featured")
  toggleFeatured(@Param("id") id: string) {
    return this.messagesService.toggleFeatured(id);
  }

  // Returns a short-lived signed URL the admin browser PUTs the audio file to,
  // plus the public URL to save as the message's downloadUrl.
  @UseGuards(JwtAuthGuard)
  @Post("/audio-upload-url")
  createAudioUploadUrl(@Body() dto: AudioUploadDto) {
    return createUploadUrl("audio", dto.filename, dto.contentType);
  }

  @UseGuards(JwtAuthGuard)
  @Get("/stats")
  getStats() {
    return this.messagesService.getStats();
  }

  @Get()
  findAll(@Query() query: Record<string, string>) {
    const page = parseInt(query.page, 10) || 1;
    const limit = 8;

    const sortField = query.sortField || "createdAt";
    const sortOrder = query.sortOrder || "desc";

    const filters = { ...query };
    delete filters.page;
    delete filters.limit;
    delete filters.sortField;
    delete filters.sortOrder;

    return this.messagesService.findAll(
      filters,
      { page, limit },
      { field: sortField, order: sortOrder as "asc" | "desc" },
    );
  }

  // Public: the website's message detail pages fetch by id.
  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.messagesService.findOne(id);
  }

  // Public: the website's Download buttons.
  @Get(":id/download")
  @Redirect()
  async download(@Param("id") id: string) {
    return { url: await this.messagesService.getDownloadUrl(id) };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor("image", {
      storage: memoryStorage(),
    }),
  )
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() createMessageDto: CreateMessageDto,
  ) {
    if (file) {
      createMessageDto.imageUrl = await uploadToR2(file, "messages");
    }

    return this.messagesService.create(createMessageDto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  @UseInterceptors(
    FileInterceptor("image", {
      storage: memoryStorage(),
    }),
  )
  async update(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() updateMessageDto: UpdateMessageDto,
  ) {
    if (file) {
      updateMessageDto.imageUrl = await uploadToR2(file, "messages");
    }

    return this.messagesService.update(id, updateMessageDto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  delete(@Param("id") id: string) {
    return this.messagesService.delete(id);
  }
}
