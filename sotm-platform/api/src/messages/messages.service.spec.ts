import { Test, TestingModule } from "@nestjs/testing";
import { MessagesService } from "./messages.service";
import { PrismaService } from "../prisma/prisma.service";
import { SpeakersService } from "../speakers/speakers.service";
import { SeriesService } from "../series/series.service";
import { SpecialMeetingsService } from "../special-meetings/special-meetings.service";
import { CategoriesService } from "../categories/categories.service";

describe("MessagesService", () => {
  let service: MessagesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MessagesService,
        { provide: PrismaService, useValue: {} },
        { provide: SpeakersService, useValue: {} },
        { provide: SeriesService, useValue: {} },
        { provide: SpecialMeetingsService, useValue: {} },
        { provide: CategoriesService, useValue: {} },
      ],
    }).compile();

    service = module.get<MessagesService>(MessagesService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
