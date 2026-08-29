import {
  IsArray,
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
} from "class-validator";
import { Transform } from "class-transformer";

export class CreateMessageDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  speaker: string;

  @Transform(({ value }: { value: string }) => new Date(value))
  @IsDate()
  date: Date;

  @Transform(({ value }: { value: string }) => JSON.parse(value) as string[])
  @IsArray()
  @IsString({ each: true })
  category: string[];

  @IsOptional()
  @IsString()
  size?: string;

  @IsUrl()
  downloadUrl: string;

  @IsUrl()
  @IsOptional() // Since it's set by the controller after upload
  imageUrl: string;

  @Transform(({ value }: { value: string }) => JSON.parse(value) as boolean)
  @IsBoolean()
  isSeries: boolean;

  @ValidateIf((o: CreateMessageDto) => o.isSeries === true)
  @IsString()
  seriesTitle: string;

  @Transform(({ value }: { value: string }) => JSON.parse(value) as boolean)
  @IsBoolean()
  specialMeeting: boolean;

  @ValidateIf((o: CreateMessageDto) => o.specialMeeting === true)
  @IsString()
  specialMeetingName: string;

  @IsOptional()
  @IsString()
  @MaxLength(400, { message: "Description should not exceed 400 characters" })
  description?: string;

  @Transform(({ value }: { value: string }) => JSON.parse(value) as number)
  @IsNumber()
  duration: number;
}
