import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OverviewModule } from "./overview/overview.module";
import { UserModule } from "./user/user.module";
import { ReservationModule } from "./reservation/reservation.module";
import { ViolationModule } from "./violation/violation.module";
import { BlacklistModule } from "./blacklist/blacklist.module";
import { AppLogger } from "./common/app.logger";
import { User } from "./user/user.entity";
import { Reservation } from "./reservation/reservation.entity";
import { Violation } from "./violation/violation.entity";
import { Blacklist } from "./blacklist/blacklist.entity";
import { envConfig } from "./config/env.config";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: envConfig.dbHost,
      port: envConfig.dbPort,
      username: envConfig.dbUser,
      password: envConfig.dbPassword,
      database: envConfig.dbName,
      entities: [User, Reservation, Violation, Blacklist],
      synchronize: false,
      logging: false,
      extra: {
        connectionLimit: 10,
      },
    }),
    OverviewModule,
    UserModule,
    ReservationModule,
    ViolationModule,
    BlacklistModule,
  ],
  providers: [AppLogger],
})
export class AppModule {}
