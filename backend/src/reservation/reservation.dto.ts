import { IsString, IsInt, IsDate, IsOptional } from "class-validator";

export class CreateReservationDto {
  @IsInt()
  user_id: number;

  @IsInt()
  equipment_id: number;

  @IsString()
  equipment_name: string;

  @IsDate()
  start_time: Date;

  @IsDate()
  end_time: Date;
}

export class UpdateReservationDto {
  @IsOptional()
  @IsDate()
  check_in_time?: Date;

  @IsOptional()
  @IsDate()
  check_out_time?: Date;

  @IsOptional()
  @IsString()
  status?: string;
}

export class ReservationQueryDto {
  @IsOptional()
  @IsInt()
  user_id?: number;

  @IsOptional()
  @IsInt()
  equipment_id?: number;

  @IsOptional()
  @IsString()
  status?: string;
}
