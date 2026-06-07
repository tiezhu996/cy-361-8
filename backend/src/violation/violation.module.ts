import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Violation } from "./violation.entity";
import { ViolationService } from "./violation.service";
import { ViolationController } from "./violation.controller";
import { BlacklistModule } from "../blacklist/blacklist.module";
import { AppLogger } from "../common/app.logger";

@Module({
  imports: [TypeOrmModule.forFeature([Violation]), BlacklistModule],
  providers: [ViolationService, AppLogger],
  controllers: [ViolationController],
  exports: [ViolationService],
})
export class ViolationModule {}
