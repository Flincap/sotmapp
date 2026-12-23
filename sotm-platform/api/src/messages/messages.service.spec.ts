import { Logger } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { MessagesService } from "./messages.service";
import { PrismaService } from "../prisma/prisma.service";
import { SpeakersService } from "../speakers/speakers.service";
import { SeriesService } from "../series/series.service";
import { SpecialMeetingsService } from "../special-meetings/special-meetings.service";
import { CategoriesService } from "../categories/categories.service";
import { deleteFromR2, r2KeyFromUrl } from "../r2.provider";

jest.mock("../r2.provider", () => ({
  ...jest.requireActual<typeof import("../r2.provider")>("../r2.provider"),
  deleteFromR2: jest.fn(),
}));

// Returns the unsigned request, so tests need no R2 credentials.
jest.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: (_client: unknown, command: { input: object }) =>
    Promise.resolve(JSON.stringify(command.input)),
}));

const PUBLIC = "https://files.example.org";
const AUDIO = `${PUBLIC}/audio/a1.mp3`;
const IMAGE = `${PUBLIC}/messages/i1.jpg`;

describe("MessagesService", () => {
  let service: MessagesService;
  const deleteFile = deleteFromR2 as jest.MockedFunction<typeof deleteFromR2>;
  const prisma = {
    message: { findUnique: jest.fn(), delete: jest.fn(), count: jest.fn() },
    speaker: { deleteMany: jest.fn() },
    series: { deleteMany: jest.fn() },
    specialMeeting: { deleteMany: jest.fn() },
  };

  const storedMessage = (overrides: Record<string, unknown> = {}) => ({
    id: "m1",
    speakerId: "s1",
    seriesId: null,
    specialMeetingId: null,
    downloadUrl: AUDIO,
    imageUrl: IMAGE,
    speaker: { name: "Speaker" },
    series: null,
    specialMeetingRef: null,
    categories: [],
    ...overrides,
  });

  beforeEach(async () => {
    process.env.R2_PUBLIC_URL = PUBLIC;
    jest.clearAllMocks();
    prisma.message.count.mockResolvedValue(0);
    deleteFile.mockResolvedValue(undefined);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MessagesService,
        { provide: PrismaService, useValue: prisma },
        { provide: SpeakersService, useValue: {} },
        { provide: SeriesService, useValue: {} },
        { provide: SpecialMeetingsService, useValue: {} },
        { provide: CategoriesService, useValue: {} },
      ],
    }).compile();

    service = module.get<MessagesService>(MessagesService);
  });

  it("r2KeyFromUrl only accepts our own public URLs", () => {
    expect(r2KeyFromUrl(AUDIO)).toBe("audio/a1.mp3");
    expect(r2KeyFromUrl("https://onedrive.live.com/x.mp3")).toBeNull();
    expect(r2KeyFromUrl(`${PUBLIC}.evil.com/audio/a1.mp3`)).toBeNull();
    expect(r2KeyFromUrl(null)).toBeNull();
  });

  it("delete removes the message's audio and image from R2", async () => {
    prisma.message.findUnique.mockResolvedValue(storedMessage());
    await service.delete("m1");
    expect(deleteFile.mock.calls).toEqual([
      ["audio/a1.mp3"],
      ["messages/i1.jpg"],
    ]);
  });

  it("delete keeps files another message still links to, and links we don't host", async () => {
    prisma.message.findUnique.mockResolvedValue(
      storedMessage({ downloadUrl: "https://onedrive.live.com/x.mp3" }),
    );
    prisma.message.count.mockResolvedValue(1);
    await service.delete("m1");
    expect(deleteFile).not.toHaveBeenCalled();
  });

  it("delete still succeeds when R2 fails, and logs it", async () => {
    prisma.message.findUnique.mockResolvedValue(
      storedMessage({ imageUrl: null }),
    );
    deleteFile.mockRejectedValue(new Error("R2 down"));
    const warn = jest.spyOn(Logger.prototype, "warn").mockImplementation();
    await expect(service.delete("m1")).resolves.toMatchObject({ id: "m1" });
    expect(prisma.message.delete).toHaveBeenCalledWith({ where: { id: "m1" } });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("audio/a1.mp3"),
      expect.any(String),
    );
  });

  it("downloads our own files under the message title", async () => {
    prisma.message.findUnique.mockResolvedValue(
      storedMessage({ title: 'Faith (Part 1): "Ìgbàgbọ́"/Hope' }),
    );
    const request = JSON.parse(await service.getDownloadUrl("m1")) as {
      Key: string;
      ResponseContentDisposition: string;
    };
    expect(request.Key).toBe("audio/a1.mp3");
    const [type, name] = request.ResponseContentDisposition.split(
      "; filename*=UTF-8''",
    );
    expect(type).toBe("attachment");
    expect(name).toMatch(/^[\w%.!~-]+$/);
    expect(decodeURIComponent(name)).toBe('Faith (Part 1): "Ìgbàgbọ́"/Hope.mp3');
  });

  it("passes through download links we don't host", async () => {
    const url = "https://example.org/x.mp3";
    prisma.message.findUnique.mockResolvedValue(
      storedMessage({ title: "T", downloadUrl: url }),
    );
    await expect(service.getDownloadUrl("m1")).resolves.toBe(url);
  });

  it("download of an unknown message is a 404", async () => {
    prisma.message.findUnique.mockResolvedValue(null);
    await expect(service.getDownloadUrl("nope")).rejects.toThrow(
      "Message not found!",
    );
  });
});
