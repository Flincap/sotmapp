import { Test, TestingModule } from "@nestjs/testing";
import { SeriesService } from "./series.service";
import { PrismaService } from "../prisma/prisma.service";

describe("SeriesService", () => {
  let service: SeriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SeriesService, { provide: PrismaService, useValue: {} }],
    }).compile();

    service = module.get<SeriesService>(SeriesService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
