import { Test, TestingModule } from "@nestjs/testing";
import { SpecialMeetingsService } from "./special-meetings.service";
import { PrismaService } from "../prisma/prisma.service";

describe("SpecialMeetingsService", () => {
  let service: SpecialMeetingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpecialMeetingsService,
        { provide: PrismaService, useValue: {} },
      ],
    }).compile();

    service = module.get<SpecialMeetingsService>(SpecialMeetingsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
