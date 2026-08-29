import { Controller, Get } from "@nestjs/common";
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
}
