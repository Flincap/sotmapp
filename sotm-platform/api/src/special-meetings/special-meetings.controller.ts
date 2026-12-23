import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { NameDto } from "../dto/name.dto";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { SpecialMeetingsService } from "./special-meetings.service";

@Controller("special-meetings")
export class SpecialMeetingsController {
  constructor(
    private readonly specialMeetingsService: SpecialMeetingsService,
  ) {}

  // Public: read-only list, usable by the website.
  @Get()
  findAll() {
    return this.specialMeetingsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() nameDto: NameDto) {
    return this.specialMeetingsService.create(nameDto.name);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  rename(@Param("id") id: string, @Body() nameDto: NameDto) {
    return this.specialMeetingsService.rename(id, nameDto.name);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  delete(@Param("id") id: string) {
    return this.specialMeetingsService.delete(id);
  }
}
