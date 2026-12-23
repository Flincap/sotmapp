import { Test, TestingModule } from "@nestjs/testing";
import { SpeakersService } from "./speakers.service";
import { PrismaService } from "../prisma/prisma.service";

describe("SpeakersService", () => {
  let service: SpeakersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SpeakersService, { provide: PrismaService, useValue: {} }],
    }).compile();

    service = module.get<SpeakersService>(SpeakersService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
