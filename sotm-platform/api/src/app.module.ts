import "dotenv/config";
import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { MessagesModule } from "./messages/messages.module";
import { ConfigModule } from "@nestjs/config";
import { SpeakersModule } from "./speakers/speakers.module";
import { AuthModule } from "./auth/auth.module";
import { AdminsModule } from "./admins/admins.module";
import { SeriesModule } from "./series/series.module";
import { SpecialMeetingsModule } from "./special-meetings/special-meetings.module";
import { CategoriesModule } from "./categories/categories.module";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ".env",
    }),
    PrismaModule,
    MessagesModule,
    SpeakersModule,
    AuthModule,
    AdminsModule,
    SeriesModule,
    SpecialMeetingsModule,
    CategoriesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
