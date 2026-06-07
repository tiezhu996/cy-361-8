import { IsString, IsInt, IsOptional } from "class-validator";

export class CreateViolationDto {
  @IsInt()
  user_id: number;

  @IsInt()
  reservation_id: number;

  @IsString()
  violation_type: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class ViolationQueryDto {
  @IsOptional()
  @IsInt()
  user_id?: number;

  @IsOptional()
  @IsInt()
  page?: number;

  @IsOptional()
  @IsInt()
  limit?: number;
}
