import { IsString, IsOptional, IsUrl } from 'class-validator';

export class PublishDto {
  @IsString() pageId!: string;
  @IsString() message!: string;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;

  /** ISO datetime (opcional) */
  @IsOptional()
  @IsString()
  scheduledAt?: string;
}
