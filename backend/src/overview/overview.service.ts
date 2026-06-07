import { Injectable } from "@nestjs/common";
import { overviewData } from "./overview.data";
import { BlacklistService } from "../blacklist/blacklist.service";
import { ViolationService } from "../violation/violation.service";
import { ReservationService } from "../reservation/reservation.service";
import { UserService } from "../user/user.service";

@Injectable()
export class OverviewService {
  constructor(
    private blacklistService: BlacklistService,
    private violationService: ViolationService,
    private reservationService: ReservationService,
    private userService: UserService,
  ) {}

  async getOverview() {
    const blacklistStats = await this.blacklistService.getBlacklistStats();
    const totalUsers = await this.userService.findAll();
    const totalReservations = await this.reservationService.findAll();
    const todayReservations = totalReservations.filter((r) => {
      const today = new Date();
      const reservationDate = new Date(r.created_at);
      return (
        reservationDate.getDate() === today.getDate() &&
        reservationDate.getMonth() === today.getMonth() &&
        reservationDate.getFullYear() === today.getFullYear()
      );
    });

    const completedReservations = totalReservations.filter(
      (r) => r.status === "completed",
    );
    const violationReservations = totalReservations.filter(
      (r) => r.status === "violation",
    );
    const fulfillmentRate =
      totalReservations.length > 0
        ? Math.round(
            (completedReservations.length /
              (completedReservations.length + violationReservations.length)) *
              100,
          )
        : 100;

    const pendingReservations = totalReservations.filter(
      (r) => r.status === "confirmed" || r.status === "in_use",
    );

    return {
      ...overviewData,
      kpis: [
        {
          label: "今日处理",
          value: todayReservations.length.toString(),
          trend: "+12%",
          tone: "primary",
        },
        {
          label: "预约/订单",
          value: totalReservations.length.toString(),
          trend: "+8%",
          tone: "warm",
        },
        {
          label: "履约率",
          value: `${fulfillmentRate}%`,
          trend: "+3%",
          tone: "cool",
        },
        {
          label: "待处理",
          value: pendingReservations.length.toString(),
          trend: "需跟进",
          tone: "neutral",
        },
        {
          label: "黑名单人数",
          value: blacklistStats.active_count.toString(),
          trend: `共 ${blacklistStats.total_count} 条记录`,
          tone: "danger",
        },
      ],
      blacklist: {
        active_count: blacklistStats.active_count,
        total_count: blacklistStats.total_count,
        active_list: blacklistStats.active_list,
      },
      stats: {
        total_users: totalUsers.length,
        total_reservations: totalReservations.length,
        completed_reservations: completedReservations.length,
        pending_reservations: pendingReservations.length,
        violation_count: violationReservations.length,
        fulfillment_rate: fulfillmentRate,
      },
    };
  }

  getHealth() {
    return { status: "ok" };
  }
}
