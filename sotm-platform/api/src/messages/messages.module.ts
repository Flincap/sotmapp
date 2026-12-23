import { Module } from "@nestjs/common";
import { MessagesController } from "./messages.controller";
import { MessagesService } from "./messages.service";
import { HttpModule } from "@nestjs/axios";
import { SeriesModule } from "../series/series.module";
import { SpeakersModule } from "../speakers/speakers.module";
import { SpecialMeetingsModule } from "../special-meetings/special-meetings.module";
import { CategoriesModule } from "../categories/categories.module";

@Module({
  imports: [
    HttpModule,
    SpeakersModule,
    SeriesModule,
    SpecialMeetingsModule,
    CategoriesModule,
  ],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
