import { IsString, IsOptional, IsInt } from "class-validator";

export class AddToBlacklistDto {
  @IsInt()
  user_id: number;

  @IsString()
  reason: string;

  @IsOptional()
  @IsInt()
  violation_count?: number;

  @IsOptional()
  expires_at?: Date;
}

export class LiftBlacklistDto {
  @IsInt()
  lifted_by: number;

  @IsOptional()
  @IsString()
  lift_reason?: string;
}

export class BlacklistQueryDto {
  @IsOptional()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;
}
