import { IsNotEmpty, IsString, Matches, MaxLength } from "class-validator";

export class AudioUploadDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  filename: string;

  // Only audio may be uploaded this way, e.g. audio/mpeg, audio/mp4, audio/x-m4a.
  @Matches(/^audio\/[a-z0-9.+-]+$/i, {
    message: "contentType must be an audio type such as audio/mpeg",
  })
  contentType: string;
}
