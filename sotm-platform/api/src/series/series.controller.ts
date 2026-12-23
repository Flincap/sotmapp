import { Controller, Get } from "@nestjs/common";
import { SeriesService } from "./series.service";

@Controller("series")
export class SeriesController {
  constructor(private readonly seriesService: SeriesService) {}

  // Public: read-only list, usable by the website.
  @Get()
  async findAll() {
    return this.seriesService.findAll();
  }
}
