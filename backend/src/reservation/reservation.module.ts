import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Reservation } from "./reservation.entity";
import { ReservationService } from "./reservation.service";
import { ReservationController } from "./reservation.controller";
import { BlacklistModule } from "../blacklist/blacklist.module";
import { ViolationModule } from "../violation/violation.module";
import { AppLogger } from "../common/app.logger";

@Module({
  imports: [
    TypeOrmModule.forFeature([Reservation]),
    BlacklistModule,
    ViolationModule,
  ],
  providers: [ReservationService, AppLogger],
  controllers: [ReservationController],
  exports: [ReservationService],
})
export class ReservationModule {}
