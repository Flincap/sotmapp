import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { SpecialMeetingsService } from "./special-meetings.service";
import { PrismaService } from "../prisma/prisma.service";

describe("SpecialMeetingsService", () => {
  let service: SpecialMeetingsService;
  const prisma = {
    specialMeeting: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    message: { updateMany: jest.fn() },
    $transaction: jest.fn(),
  };
  const meeting = { id: "m1", name: "Easter Convetion" };

  beforeEach(async () => {
    jest.clearAllMocks();
    prisma.specialMeeting.findFirst.mockResolvedValue(null);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SpecialMeetingsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<SpecialMeetingsService>(SpecialMeetingsService);
  });

  describe("create", () => {
    it("creates a manual meeting with a tidied name", async () => {
      await service.create("  Easter   Convention ");
      expect(prisma.specialMeeting.create).toHaveBeenCalledWith({
        data: { name: "Easter Convention", manual: true },
      });
    });

    it("rejects a name that exists in another case", async () => {
      prisma.specialMeeting.findFirst.mockResolvedValue({
        id: "m2",
        name: "Easter Convention",
      });
      await expect(service.create("easter convention")).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.specialMeeting.create).not.toHaveBeenCalled();
    });
  });

  describe("findOrCreateByName (upload form)", () => {
    it("reuses a meeting whose name differs only in case or spacing", async () => {
      prisma.specialMeeting.findFirst.mockResolvedValue({
        id: "m2",
        name: "Easter Convention",
      });
      await expect(
        service.findOrCreateByName("easter convention "),
      ).resolves.toBe("m2");
      expect(prisma.specialMeeting.upsert).not.toHaveBeenCalled();
    });

    it("creates a new meeting on first use", async () => {
      prisma.specialMeeting.upsert.mockResolvedValue({ id: "m3" });
      await expect(service.findOrCreateByName("Youth Camp")).resolves.toBe(
        "m3",
      );
    });
  });

  describe("rename", () => {
    it("renames when no other meeting has the name", async () => {
      prisma.specialMeeting.findUnique.mockResolvedValue(meeting);
      await expect(
        service.rename("m1", "  Easter Convention "),
      ).resolves.toEqual({
        id: "m1",
        name: "Easter Convention",
        merged: false,
      });
      expect(prisma.specialMeeting.update).toHaveBeenCalledWith({
        where: { id: "m1" },
        data: { name: "Easter Convention" },
      });
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it("merges into the meeting that already has the name", async () => {
      prisma.specialMeeting.findUnique.mockResolvedValue(meeting);
      prisma.specialMeeting.findFirst.mockResolvedValue({
        id: "m2",
        name: "Easter Convention",
      });
      await expect(service.rename("m1", "easter convention")).resolves.toEqual({
        id: "m2",
        name: "Easter Convention",
        merged: true,
      });
      expect(prisma.message.updateMany).toHaveBeenCalledWith({
        where: { specialMeetingId: "m1" },
        data: { specialMeetingId: "m2" },
      });
      expect(prisma.specialMeeting.delete).toHaveBeenCalledWith({
        where: { id: "m1" },
      });
      expect(prisma.specialMeeting.update).not.toHaveBeenCalled();
    });

    it("rejects an unknown meeting", async () => {
      prisma.specialMeeting.findUnique.mockResolvedValue(null);
      await expect(service.rename("nope", "X")).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe("delete", () => {
    it("deletes an empty meeting", async () => {
      prisma.specialMeeting.findUnique.mockResolvedValue({
        ...meeting,
        _count: { messages: 0 },
      });
      await service.delete("m1");
      expect(prisma.specialMeeting.delete).toHaveBeenCalledWith({
        where: { id: "m1" },
      });
    });

    it("refuses to delete a meeting that still has messages", async () => {
      prisma.specialMeeting.findUnique.mockResolvedValue({
        ...meeting,
        _count: { messages: 2 },
      });
      await expect(service.delete("m1")).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.specialMeeting.delete).not.toHaveBeenCalled();
    });
  });
});
