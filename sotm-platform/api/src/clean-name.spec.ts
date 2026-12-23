import { BadRequestException } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { cleanName } from "./clean-name";
import { PrismaService } from "./prisma/prisma.service";
import { SpeakersService } from "./speakers/speakers.service";
import { CategoriesService } from "./categories/categories.service";
import { SeriesService } from "./series/series.service";

describe("cleanName", () => {
  it("trims and collapses spaces", () => {
    expect(cleanName("  Easter   Convention ")).toBe("Easter Convention");
  });

  it("rejects blank names", () => {
    expect(() => cleanName("   ")).toThrow(BadRequestException);
  });
});

/** The upload form and Bulk Upload pass names as typed; a name that differs
 *  only in case or spacing must reuse the existing row, not create another. */
describe.each([
  ["speaker", SpeakersService, "findOrCreateByName", "name"],
  ["category", CategoriesService, "findOrCreateByName", "name"],
  ["series", SeriesService, "findOrCreateByTitle", "title"],
] as const)("%s find-or-create", (model, Service, method, field) => {
  const table = { findFirst: jest.fn(), upsert: jest.fn() };
  let service: Record<string, (name: string) => Promise<string>>;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        Service,
        { provide: PrismaService, useValue: { [model]: table } },
      ],
    }).compile();
    service = module.get(Service);
  });

  it("reuses a row whose name differs only in case or spacing", async () => {
    table.findFirst.mockResolvedValue({ id: "existing" });
    await expect(service[method]("  apostle   SEGUN ")).resolves.toBe(
      "existing",
    );
    expect(table.findFirst).toHaveBeenCalledWith({
      where: { [field]: { equals: "apostle SEGUN", mode: "insensitive" } },
    });
    expect(table.upsert).not.toHaveBeenCalled();
  });

  it("creates a tidied row on first use", async () => {
    table.findFirst.mockResolvedValue(null);
    table.upsert.mockResolvedValue({ id: "new" });
    await expect(service[method]("  Youth   Camp ")).resolves.toBe("new");
    expect(table.upsert).toHaveBeenCalledWith({
      where: { [field]: "Youth Camp" },
      update: {},
      create: { [field]: "Youth Camp" },
    });
  });
});
