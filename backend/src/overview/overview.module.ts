import { Module } from "@nestjs/common";
import { OverviewController } from "./overview.controller";
import { OverviewService } from "./overview.service";
import { BlacklistModule } from "../blacklist/blacklist.module";
import { ViolationModule } from "../violation/violation.module";
import { ReservationModule } from "../reservation/reservation.module";
import { UserModule } from "../user/user.module";
import { AppLogger } from "../common/app.logger";

@Module({
  imports: [BlacklistModule, ViolationModule, ReservationModule, UserModule],
  controllers: [OverviewController],
  providers: [OverviewService, AppLogger],
})
export class OverviewModule {}
