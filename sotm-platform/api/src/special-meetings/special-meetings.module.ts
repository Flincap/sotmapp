import { Module } from "@nestjs/common";
import { SpecialMeetingsController } from "./special-meetings.controller";
import { SpecialMeetingsService } from "./special-meetings.service";

@Module({
  controllers: [SpecialMeetingsController],
  providers: [SpecialMeetingsService],
  exports: [SpecialMeetingsService],
})
export class SpecialMeetingsModule {}
